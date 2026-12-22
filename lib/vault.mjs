import { migrate } from "./migrations.mjs";
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { existsSync, openSync, closeSync } from "node:fs";
import { isAbsolute } from "node:path";
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export const token = () => randomBytes(32).toString("base64url");
export function connect(file) {
  if (!file || !isAbsolute(file) || !existsSync(file))
    throw Error("Missing catalogue database");
  const db = new DatabaseSync(file);
  db.exec("PRAGMA busy_timeout=3000");
  return db;
}
export function provision(file, categories, rows) {
  if (!isAbsolute(file))
    throw Error("Supply an absolute path outside the website");
  const names = new Set([
    ...Object.values(categories).flatMap((c) => c.brands),
    ...rows.map((p) => p.brand),
  ]);
  const brands = Array.from(names, (name) => ({
    id: randomUUID(),
    name,
    visible: true,
    categories: Object.keys(categories).filter((k) =>
      categories[k].brands.includes(name),
    ),
  }));
  const items = rows.map(({ brand, verified, ...row }) => ({
    ...row,
    id: randomUUID(),
    brandId: brands.find((b) => b.name === brand).id,
    visible: verified,
    model: "",
    description: "",
  }));
  closeSync(openSync(file, "wx", 0o600));
  const db = connect(file);
  try {
    migrate(db);
    db.prepare("INSERT INTO catalogue VALUES(1,1,?)").run(
      JSON.stringify({ brands, items }),
    );
    return rotate(db);
  } finally {
    db.close();
  }
}
export function rotate(db) {
  const secret = token();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("INSERT OR REPLACE INTO owner(id,auth) VALUES(1,?)").run(
      digest(secret),
    );
    db.exec("DELETE FROM sessions; COMMIT");
    return secret;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
