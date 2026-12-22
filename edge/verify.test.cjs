const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const ts = require("typescript");
const { scryptSync } = require("node:crypto");
const source = ts.transpileModule(readFileSync("supabase/functions/veer-preview-login/index.ts", "utf8"), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
let handler,
  calls = [],
  limited = false,
  available = true;
const salt = "a".repeat(32),
  key = "b".repeat(64),
  next = "c".repeat(64);
const proof = [
  "scrypt",
  salt,
  scryptSync("fixture", salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 192 * 1024 * 1024,
  }).toString("hex"),
].join("$");
async function fakeFetch(url, options) {
  assert.equal(url, "https://fixture.invalid/rest/v1/rpc/veer_gateway");
  const { op, args } = JSON.parse(options.body);
  calls.push(op);
  assert.equal(options.headers["x-veer-key"], key);
  assert.equal(options.redirect, "error");
  if (!available) return new Response(null, { status: 503 });
  if (op === "version") return Response.json(13);
  if (op === "reserve") return Response.json(limited ? null : proof);
  assert.equal(op, "login");
  assert.deepEqual(args, { next, session: null, proof });
  return Response.json(true);
}
new Function("exports", "require", "Deno", "fetch", source)(
  {},
  require,
  {
    serve: (fn) => (handler = fn),
    env: { get: () => "https://fixture.invalid" },
  },
  fakeFetch,
);
async function check(status, password, ops, serverKey = key) {
  calls = [];
  const response = await handler(
    new Request("https://fixture.invalid", {
      method: "POST",
      headers: { "x-veer-key": serverKey, apikey: "fixture" },
      body: JSON.stringify({ password, next, session: null }),
    }),
  );
  assert.equal(response.status, status);
  assert.equal(await response.text(), "");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(calls, ops);
}
(async () => {
  await check(403, "fixture", [], "");
  await check(400, null, ["version"]);
  available = false;
  await check(503, "fixture", ["version"]);
  available = true;
  limited = true;
  await check(429, "fixture", ["version", "reserve"]);
  limited = false;
  await check(401, "different", ["version", "reserve"]);
  await check(204, "fixture", ["version", "reserve", "login"]);
  console.log("Six isolated verifier checks passed with mocked gateway");
})();
