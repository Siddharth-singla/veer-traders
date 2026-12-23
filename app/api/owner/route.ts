import { cloud, validSession, rpc, invalidateStore } from "@/lib/remote";
import type { State } from "@/lib/owner";
import { NextResponse } from "next/server";

import {
  credential,
  needsPassword,
  hashPassword,
  matches,
} from "@/lib/password";
import sharp from "sharp";

import {
  configured,
  database,
  read,
  authorized,
  session,
  secure,
  cookieName,
} from "@/lib/owner";
import { digest, token } from "@/lib/vault.mjs";
import { action, change } from "@/lib/changes";
const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });
const limit = 4200000;
export async function GET() {
  const hash = await session();
  return new Response(null, {
    status:
      configured() &&
      (cloud()
        ? await validSession(hash)
        : database((db) => authorized(db, hash)))
        ? 204
        : 401,
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!configured()) return fail("Owner access has not been configured.", 503);
  if (
    !origin ||
    !(secure()
      ? origin === process.env.SITE_URL ||
        (cloud() &&
          origin === "https://review--veer-traders-morinda.netlify.app")
      : !process.env.SITE_URL &&
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) ||
    new URL(origin).host !== req.headers.get("host")
  )
    return fail("Use the shop’s own address.", 403);
  if (req.headers.get("content-type") !== "application/json" || !req.body)
    return fail("JSON required.", 415);
  try {
    const hash = await session();
    const logged = cloud()
      ? await validSession(hash)
      : database((db) => authorized(db, hash));
    const reader = req.body.getReader(),
      parts = [];
    let count = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      count += value.length;
      if (count > (logged ? limit : 1024)) {
        await reader.cancel();
        return fail("Request too large.", 413);
      }
      parts.push(value);
    }
    const body = JSON.parse(Buffer.concat(parts).toString());
    if (body?.action !== "login" && !logged)
      return fail("Sign in again to continue.", 401);
    const result = action.safeParse(body);
    if (!result.success)
      return fail(
        "Check " +
          (result.error.issues[0]?.path.join(".") || "the entered fields") +
          " and try again.",
      );
    const a = result.data;
    if (a.action === "deleteEnquiry") {
      if (!cloud()) return fail("Inbox unavailable.", 503);
      const deleted = await rpc<boolean | null>("deleteEnquiry", {
        session: hash,
        id: a.id,
      });
      if (deleted === null) return fail("Sign in again.", 401);
      if (deleted === false) return fail("Enquiry already removed.", 404);
      if (deleted !== true) return fail("Unable to confirm deletion.", 503);
      return NextResponse.json({ deleted: a.id });
    }
    const options = {
      httpOnly: true,
      secure: secure(),
      sameSite: "strict" as const,
      path: "/",
    };
    let proof = "",
      newPassword = "";
    if (a.action === "login") {
      const now = Date.now();
      const reservation = cloud()
        ? { auth: await rpc<string | null>("reserve") }
        : database((db) =>
            db
              .prepare(
                "UPDATE owner SET attempts=CASE WHEN since<=? THEN 1 ELSE attempts+1 END,since=CASE WHEN since<=? THEN ? ELSE since END WHERE id=1 AND (since<=? OR attempts<8) RETURNING auth",
              )
              .get(now - 60000, now - 60000, now, now - 60000),
          );
      if (!reservation?.auth)
        return fail("Too many attempts. Wait a minute.", 429);
      proof = String(reservation.auth);
      if (!(await matches(a.key, proof)))
        return fail("Sign-in failed. Check your credentials.", 401);
    }
    if (a.action === "password") {
      if (cloud()) return fail("Password already configured.", 409);
      proof = database(credential);
      if (!needsPassword(proof))
        return fail("Password already set. Sign in again.", 409);
      if (a.password.trim().length < 15 || digest(a.password) === proof)
        return fail("Choose a new password with at least 15 characters.");
      newPassword = await hashPassword(a.password);
    }
    let picture: Buffer | undefined;
    if (a.action === "product" && a.image) {
      if (!a.rights || !/^data:image\/(jpeg|png|webp);base64,/.test(a.image))
        return fail("Confirm rights and choose JPEG, PNG or WebP.");
      try {
        const file = sharp(Buffer.from(a.image.split(",")[1], "base64"), {
          limitInputPixels: 20000000,
        });
        if (!["jpeg", "png", "webp"].includes((await file.metadata()).format))
          return fail("Unsupported image.");
        picture = await file
          .rotate()
          .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
      } catch {
        return fail("Could not read image. Try a smaller JPEG, PNG or WebP.");
      }
    }
    if (cloud()) {
      if (a.action === "login" || a.action === "logout") {
        const raw = a.action === "login" ? token() : "";
        const ok = await rpc<boolean>(a.action, {
          session: hash,
          proof,
          next: raw ? digest(raw) : undefined,
        });
        if (!ok) return fail("Sign in again.", 401);
        const res = NextResponse.json({ ok: true });
        res.cookies.set(cookieName(), raw, {
          ...options,
          maxAge: raw ? 28800 : 0,
        });
        return res;
      }
      if (a.action === "password")
        return fail("Password already configured.", 409);
      const state = await rpc<State | null>("owner", { session: hash });
      if (!state) return fail("Sign in again.", 401);
      const result = change(state, a, picture);
      if (result instanceof Response) return result;
      const saved = await rpc<boolean | null>("save", {
        session: hash,
        state,
        imageId: result.imageId,
        image: picture?.toString("base64"),
      });
      if (saved === null) return fail("Sign in again.", 401);
      if (!saved)
        return fail(
          "Another device changed the catalogue. Reload before editing.",
          409,
        );
      invalidateStore();
      return NextResponse.json(state);
    }
    return database((db) => {
      db.exec("BEGIN IMMEDIATE");
      const finish = (response: Response) => {
        db.exec("COMMIT");
        return response;
      };
      try {
        if (a.action === "login" || a.action === "password") {
          if (credential(db) !== proof)
            return fail("Credentials changed. Sign in again.", 401);
          if (a.action === "password") {
            if (!authorized(db, hash)) return fail("Sign in again.", 401);
            db.prepare("UPDATE owner SET auth=? WHERE id=1").run(newPassword);
            db.exec("DELETE FROM sessions");
          }
          const now = Date.now();
          const raw = token(),
            res = NextResponse.json({ ok: true });
          db.exec("UPDATE owner SET attempts=0");
          db.prepare("DELETE FROM sessions WHERE expires<=? OR hash=?").run(
            now,
            hash,
          );
          db.prepare("INSERT INTO sessions VALUES(?,?)").run(
            digest(raw),
            now + 8 * 3600000,
          );
          res.cookies.set(cookieName(), raw, { ...options, maxAge: 28800 });
          return finish(res);
        }
        if (!authorized(db, hash))
          return fail("Session expired. Sign in again.", 401);
        if (a.action === "logout") {
          db.prepare("DELETE FROM sessions WHERE hash=?").run(hash);
          const res = NextResponse.json({ ok: true });
          res.cookies.set(cookieName(), "", { ...options, maxAge: 0 });
          return finish(res);
        }
        const state = read(db);
        const result = change(state, a, picture);
        if (result instanceof Response) return result;
        if (result.imageId) {
          if (picture)
            db.prepare("INSERT OR REPLACE INTO pictures VALUES(?,?)").run(
              result.imageId,
              picture,
            );
          else
            db.prepare("DELETE FROM pictures WHERE id=?").run(result.imageId);
        }
        db.prepare("UPDATE catalogue SET body=?,version=? WHERE id=1").run(
          JSON.stringify({
            brands: state.brands,
            items: state.items,
            custom: state.custom,
            overrides: state.overrides,
          }),
          state.version,
        );
        return finish(NextResponse.json(state));
      } finally {
        if (db.isTransaction) db.exec("ROLLBACK");
      }
    });
  } catch (e) {
    return e instanceof SyntaxError
      ? fail("Invalid JSON.")
      : fail("Unable to save. Check the server and reload.", 503);
  }
}
