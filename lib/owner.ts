import { cloud } from "./remote";
import { cookies } from "next/headers";
import { connect, digest } from "./vault.mjs";
import type { DatabaseSync } from "node:sqlite";
import type { Product } from "./catalog";
export type Brand = {
  id: string;
  name: string;
  categories: string[];
  visible: boolean;
};
export type Item = Omit<Product, "brand" | "verified"> & {
  id: string;
  brandId: string;
  visible: boolean;
  model: string;
  description: string;
};
export type State = {
  overrides?: { slug: string; name: string; group: string; icon: string }[];
  custom?: { slug: string; name: string; group: string; icon?: string }[];
  brands: Brand[];
  items: Item[];
  version: number;
};
export const configured = () => cloud() || !!process.env.VEER_DB;
export function database<T>(fn: (db: DatabaseSync) => T) {
  const db = connect(process.env.VEER_DB);
  try {
    return fn(db);
  } finally {
    db.close();
  }
}
export function read(db: DatabaseSync): State {
  const row = db
    .prepare("SELECT version,body FROM catalogue WHERE id=1")
    .get() as { version: number; body: string };
  return { ...JSON.parse(row.body), version: row.version };
}
export const secure = () =>
  cloud() || !!process.env.SITE_URL?.startsWith("https://");
export const cookieName = () => (secure() ? "__Host-veer" : "veer_local");
export async function session() {
  const value = (await cookies()).get(cookieName())?.value;
  return value ? digest(value) : null;
}
export function authorized(db: DatabaseSync, hash: string | null) {
  return (
    !!hash &&
    !!db
      .prepare("SELECT 1 FROM sessions WHERE hash=? AND expires>?")
      .get(hash, Date.now())
  );
}
