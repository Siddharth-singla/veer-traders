import { cloud, validSession, rpc, invalidateStore } from "@/lib/remote";
import type { State } from "@/lib/owner";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  credential,
  needsPassword,
  hashPassword,
  matches,
} from "@/lib/password";
import sharp from "sharp";
import { z } from "zod";
import { groups } from "@/lib/shop";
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
const input = z.string().trim().min(1).max(100);
const common = {
  version: z.number().int().positive(),
  id: z.uuid().optional(),
};
const action = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("deleteEnquiry"),
    id: z.int().positive(),
  }),
  z.strictObject({ action: z.literal("login"), key: z.string().max(150) }),
  z.strictObject({
    action: z.literal("password"),
    password: z.string().min(15).max(150),
  }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({
    ...common,
    id: z.uuid(),
    action: z.literal("delete"),
    kind: z.enum(["brand", "product"]),
  }),
  z.strictObject({
    ...common,
    action: z.literal("brand"),
    name: input,
    visible: z.boolean(),
    categories: z.array(z.string().max(100)).max(200),
    additions: z
      .array(
        z.strictObject({
          name: z
            .string()
            .trim()
            .min(2)
            .max(50)
            .regex(/^[\p{L}\p{N}][\p{L}\p{M}\p{N} &()+.,/-]*$/u),
          group: z.enum([...groups.map((c) => c.group), "Other"]),
        }),
      )
      .max(20)
      .default([]),
  }),
  z.strictObject({
    ...common,
    action: z.literal("product"),
    brandId: z.uuid(),
    name: input,
    model: z.string().trim().max(80),
    description: z.string().trim().max(1200),
    category: z.string().max(100),
    visible: z.boolean(),
    price: z.number().positive().max(99999999).multipleOf(0.01).optional(),
    confirmed: z.boolean(),
    image: z.string().optional(),
    rights: z.boolean(),
    clear: z.boolean(),
  }),
]);
const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });
function change(
  state: State,
  a: Extract<z.infer<typeof action>, { version: number }>,
  picture?: Buffer,
) {
  let imageId: string | undefined;
  if (state.version !== a.version)
    return fail(
      "Another device changed the catalogue. Reload before editing.",
      409,
    );
  const known = [...groups, ...(state.custom || [])];
  const valid = new Set(known.map((c) => c.slug));
  if (
    (a.action === "brand" && a.categories.some((k) => !valid.has(k))) ||
    (a.action === "product" && !valid.has(a.category))
  )
    return fail("Choose a saved category.");
  const id = a.id || randomUUID();
  const item = state.items.find((p) => p.id === id),
    brand = state.brands.find((b) => b.id === id);
  if (a.id && !(item || brand)) return fail("Record not found.", 404);
  if (a.action === "delete") {
    if (a.kind === "brand" && brand) {
      if (state.items.some((p) => p.brandId === id))
        return fail(
          "Move or remove linked products first. Hiding keeps them.",
          409,
        );
      state.brands = state.brands.filter((b) => b.id !== id);
    } else if (a.kind === "product" && item) {
      state.items = state.items.filter((p) => p.id !== id);
      imageId = id;
    } else return fail("Record not found.", 404);
  } else if (a.action === "brand") {
    if (item) return fail("Invalid brand.");
    if (
      state.brands.some(
        (b) => b.id !== id && b.name.toLowerCase() === a.name.toLowerCase(),
      )
    )
      return fail("That brand already exists.");
    for (const entry of a.additions) {
      const name = entry.name.normalize("NFKC").replace(/\s+/g, " ").trim();
      const normal = (s: string) =>
        s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
      if (known.some((c) => normal(c.name) === normal(name)))
        return fail("This category already exists. Select it in the list.");
      if (known.length >= 200) return fail("Category limit reached.");
      const slug =
        "cat-" +
        (name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "item") +
        "-" +
        randomUUID().slice(0, 8);
      const added = { name, group: entry.group, slug };
      (state.custom ??= []).push(added);
      known.push(added);
      a.categories.push(slug);
    }
    const row = {
      id,
      name: a.name,
      visible: a.visible,
      categories: a.categories,
    };
    if (brand) Object.assign(brand, row);
    else state.brands.push(row);
  } else {
    if (brand || !state.brands.some((b) => b.id === a.brandId))
      return fail("Choose an existing brand.");
    if (a.price !== undefined && !a.confirmed)
      return fail("Confirm the price or leave it empty.");
    if (
      state.items.some(
        (p) =>
          p.id !== id &&
          p.brandId === a.brandId &&
          p.name.toLowerCase() === a.name.toLowerCase() &&
          p.model.toLowerCase() === a.model.toLowerCase(),
      )
    )
      return fail("This brand, product and model already exist.");
    const slug =
      item?.slug ||
      (a.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "product") +
        "-" +
        id.slice(0, 10);
    const row = {
      id,
      slug,
      brandId: a.brandId,
      name: a.name,
      category: a.category,
      model: a.model,
      description: a.description,
      visible: a.visible,
      price: a.price,
      checked: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
      photo: picture ? "upload" : a.clear ? undefined : item?.photo,
    };
    if (picture) imageId = id;
    else if (a.clear) imageId = id;
    if (item) Object.assign(item, row);
    else state.items.push(row);
  }
  state.version++;

  return { imageId };
}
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
      if (result instanceof NextResponse) return result;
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
      const finish = (response: NextResponse) => {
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
        if (result instanceof NextResponse) return result;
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
