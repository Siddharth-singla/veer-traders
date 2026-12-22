// Supabase Edge Function. Only the server holding the shop gateway key can reserve a login.
import { scrypt, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
Deno.serve(async (req) => {
  const result = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  const key = req.headers.get("x-veer-key"),
    api = req.headers.get("apikey");
  if (req.method !== "POST" || !api || !key || key.length !== 64)
    return result(403);
  try {
    const rpc = async (op: string, args: unknown) => {
      const r = await fetch(
        Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/veer_gateway",
        {
          method: "POST",
          redirect: "error",
          headers: {
            "x-veer-key": key,
            apikey: api,
            "content-type": "application/json",
          },
          body: JSON.stringify({ op, args }),
        },
      );
      if (!r.ok) throw Error();
      return r.json();
    };
    if (!Number.isInteger(await rpc("version", {}))) return result(403);
    const { password, next, session } = await req.json();
    if (
      typeof password !== "string" ||
      password.length > 150 ||
      typeof next !== "string" ||
      !/^[a-f0-9]{64}$/.test(next)
    )
      return result(400);
    const proof = await rpc("reserve", {});
    if (!proof) return result(429);
    const [method, salt, expected] = proof.split("$");
    if (method !== "scrypt" || !salt || expected?.length !== 128)
      return result(503);
    const derived = await new Promise<Buffer>((resolve, reject) =>
      scrypt(
        password,
        salt,
        64,
        { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
        (err, key) => (err ? reject(err) : resolve(key)),
      ),
    );
    if (!timingSafeEqual(derived, Buffer.from(expected, "hex")))
      return result(401);
    return result((await rpc("login", { next, session, proof })) ? 204 : 401);
  } catch {
    return result(503);
  }
});
