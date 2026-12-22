import type { State } from "./owner";
export const cloud = () =>
  process.env.VEER_STORAGE === "supabase" || !!process.env.NETLIFY;
async function request<T>(
  op: string,
  args: Record<string, unknown>,
  timeout: number,
): Promise<T> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.VEER_SERVER_KEY;
  const publishable = process.env.VEER_PUBLISHABLE_KEY;
  if (
    !url ||
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) ||
    !key ||
    key.length !== 64 ||
    !publishable
  )
    throw Error("Missing shop configuration");
  const r = await fetch(url + "/rest/v1/rpc/veer_gateway", {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    headers: {
      apikey: publishable,
      "x-veer-key": key,
      "content-type": "application/json",
    },
    body: JSON.stringify({ op, args }),
    signal: AbortSignal.timeout(timeout),
  });
  if (!r.ok) throw Error("Shop storage unavailable");
  return r.json();
}
export async function rpc<T>(
  op: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const storefront = op === "version" || op === "catalogue";
  const safe = storefront || ["check", "owner", "image"].includes(op);
  if (!safe) return request<T>(op, args, 8000);
  try {
    return await request<T>(op, args, storefront ? 1200 : 3500);
  } catch {
    return request<T>(op, args, storefront ? 1600 : 4000);
  }
}

// Only catalogue reads share work. Never reuse session checks or owner responses.
let snapshot: { state: State; until: number } | undefined;
let inflight: Promise<State | null> | undefined;
export function invalidateStore() {
  snapshot = undefined;
  inflight = undefined;
}
export async function loadStore(): Promise<State | null> {
  if (snapshot && snapshot.until > Date.now()) return snapshot.state;
  if (process.env.EDGE_WORKER) return rpc<State>("catalogue").catch(() => null);
  if (inflight) return inflight;
  const read = rpc<State>("catalogue")
    .then((value) => {
      if (
        !value?.version ||
        !Array.isArray(value.items) ||
        !Array.isArray(value.brands)
      )
        throw Error("Invalid catalogue");
      if (inflight === read)
        snapshot = { state: value, until: Date.now() + 8000 };
      return value;
    })
    .catch(() => {
      console.warn("Catalogue read unavailable. Displaying categories only.");
      return null;
    })
    .finally(() => {
      if (inflight === read) inflight = undefined;
    });
  inflight = read;
  return read;
}
export const validSession = (session: string | null) =>
  session ? rpc<boolean>("check", { session }) : Promise.resolve(false);
