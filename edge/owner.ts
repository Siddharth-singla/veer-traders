import { trustedSite } from "../lib/site-hosts";
import { rpc, validSession, invalidateStore } from "../lib/remote";
import { action, change } from "../lib/changes";
import { createHash, randomBytes } from "node:crypto";
import { Buffer } from "node:buffer";
const cookie = "__Host-veer";
const hash = (v: string) => createHash("sha256").update(v).digest("hex");
export function session(req: Request) {
  const raw = req.headers
    .get("cookie")
    ?.match(/(?:^|; )__Host-veer=([a-zA-Z0-9_-]{43})(?:;|$)/)?.[1];
  return raw ? hash(raw) : null;
}
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
function login(raw: string) {
  return Response.json(
    { ok: true },
    {
      headers: {
        "Set-Cookie":
          cookie +
          "=" +
          raw +
          "; Max-Age=" +
          (raw ? 28800 : 0) +
          "; Path=/; Secure; HttpOnly; SameSite=Strict",
      },
    },
  );
}
function webp(s: string) {
  if (!/^data:image\/webp;base64,/.test(s) || s.length > 1800000) throw Error();
  const b = Buffer.from(s.split(",")[1], "base64");
  if (
    b.toString("ascii", 0, 4) !== "RIFF" ||
    b.toString("ascii", 8, 12) !== "WEBP" ||
    b.readUInt32LE(4) !== b.length - 8
  )
    throw Error();
  const kind = b.toString("ascii", 12, 16);
  const wh =
    kind === "VP8 "
      ? [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]
      : kind === "VP8X"
        ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
        : kind === "VP8L"
          ? [
              1 + (b.readUInt32LE(21) & 16383),
              1 + ((b.readUInt32LE(21) >>> 14) & 16383),
            ]
          : [];
  if (wh.length !== 2 || wh.some((n) => n < 1 || n > 1200)) throw Error();
  return b;
}
export async function owner(req: Request) {
  const prior = session(req);
  const logged = await validSession(prior);
  if (req.method === "GET")
    return new Response(null, { status: logged ? 204 : 401 });
  if (
    req.method !== "POST" ||
    !trustedSite(new URL(req.url).origin) ||
    req.headers.get("origin") !== new URL(req.url).origin
  )
    return fail("Use the shop’s own address.", 403);
  if (req.headers.get("content-type") !== "application/json" || !req.body)
    return fail("JSON required.", 415);
  const reader = req.body.getReader(),
    parts = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > (logged ? 1850000 : 1024)) {
      await reader.cancel();
      return fail("Request too large.", 413);
    }
    parts.push(value);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(parts).toString());
  } catch {
    return fail("Invalid JSON.");
  }
  if (body?.action !== "login" && !logged) return fail("Please sign in.", 401);
  const parsed = action.safeParse(body);
  if (!parsed.success) return fail("Check your entries.");
  const a = parsed.data;
  if (a.action === "login") {
    const raw = randomBytes(32).toString("base64url");
    const result = await fetch(
      process.env.SUPABASE_URL + "/functions/v1/veer-preview-login",
      {
        method: "POST",
        redirect: "error",
        headers: {
          "content-type": "application/json",
          "x-veer-key": process.env.VEER_SERVER_KEY!,
          apikey: process.env.VEER_PUBLISHABLE_KEY!,
        },
        body: JSON.stringify({
          password: a.key,
          next: hash(raw),
          session: prior,
        }),
        signal: AbortSignal.timeout(15000),
      },
    );
    return result.status === 204
      ? login(raw)
      : fail(
          result.status === 429
            ? "Too many attempts. Wait a minute."
            : result.status === 401
              ? "Sign-in failed."
              : "Login unavailable.",
          result.status === 401 ? 401 : result.status === 429 ? 429 : 503,
        );
  }
  if (a.action === "logout") {
    await rpc("logout", { session: prior });
    return login("");
  }
  if (a.action === "password") return fail("Password already set.", 409);
  if (a.action === "deleteEnquiry") {
    const ok = await rpc("deleteEnquiry", { session: prior, id: a.id });
    return ok === true
      ? Response.json({ deleted: a.id })
      : ok === false
        ? fail("Already removed.", 404)
        : fail("Sign in again.", 401);
  }
  const state = await rpc<import("../lib/owner").State | null>("owner", {
    session: prior,
  });
  if (!state) return fail("Sign in again.", 401);
  let picture;
  if (a.action === "product" && a.image) {
    if (!a.rights) return fail("Confirm photo rights.");
    try {
      picture = webp(a.image);
    } catch {
      return fail("Invalid photo.");
    }
  }
  const result = change(state, a, picture);
  if (result instanceof Response) return result;
  const ok = await rpc("save", {
    session: prior,
    state,
    imageId: result.imageId,
    image: picture?.toString("base64"),
  });
  if (ok !== true)
    return fail(
      "Session expired or catalogue changed. Reload.",
      ok === null ? 401 : 409,
    );
  invalidateStore();
  return Response.json(state);
}
