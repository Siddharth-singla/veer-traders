import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { digest } from "./vault.mjs";
import type { DatabaseSync } from "node:sqlite";
export function credential(db: DatabaseSync) {
  return String(
    db.prepare("SELECT auth FROM owner WHERE id=1").get()?.auth || "",
  );
}
export function needsPassword(auth: string) {
  return /^[a-f0-9]{64}$/.test(auth);
}
function derive(value: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      value,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  );
}
export async function hashPassword(value: string) {
  const salt = randomBytes(16).toString("hex");
  return ["scrypt", salt, (await derive(value, salt)).toString("hex")].join(
    "$",
  );
}
export async function matches(value: string, auth: string) {
  if (needsPassword(auth))
    return timingSafeEqual(Buffer.from(auth), Buffer.from(digest(value)));
  const [method, salt, hash] = auth.split("$");
  if (method !== "scrypt" || !salt || !hash || hash.length !== 128)
    return false;
  return timingSafeEqual(await derive(value, salt), Buffer.from(hash, "hex"));
}
