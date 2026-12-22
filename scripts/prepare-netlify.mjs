// Run only in the isolated Windows staging directory after Netlify's Next build.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const root = ".netlify/functions-internal/___netlify-server-handler";
const handler = path.join(root, "___netlify-server-handler.mjs");
const src = fs.readFileSync(handler, "utf8");
const dir = path.basename(process.cwd());
assert.equal(dir, "release-veer");
const fixed = src.replace(/'\\var\\task\\[^']+'/g, (m) =>
  m.replaceAll("\\", "/"),
);
assert(fixed.includes("process.chdir('/var/task/" + dir + "')"));
fs.writeFileSync(handler, fixed);
const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
for (const name of ["sharp-libvips-linux-x64", "sharp-linux-x64"]) {
  const id = "node_modules/@img/" + name;
  const { resolved, integrity } = lock.packages[id];
  assert(
    resolved.startsWith("https://registry.npmjs.org/@img/" + name + "/-/"),
  );
  const res = await fetch(resolved, { redirect: "error" });
  assert(res.ok);
  const bytes = Buffer.from(await res.arrayBuffer());
  assert.equal(
    "sha512-" + createHash("sha512").update(bytes).digest("base64"),
    integrity,
  );
  const dest = path.join(root, dir, id);
  fs.mkdirSync(dest, { recursive: true });
  execFileSync(
    "tar.exe",
    ["-xzf", "-", "--strip-components", "1", "-C", dest],
    { input: bytes },
  );
  assert(fs.existsSync(path.join(dest, "package.json")));
}
const config = fs.readFileSync(".netlify/netlify.toml", "utf8");
const original = fs.readFileSync("netlify.toml", "utf8");
if (!original.includes("[[redirects]]"))
  fs.appendFileSync(
    "netlify.toml",
    "\n" + config.slice(config.indexOf("[[redirects]]")),
  );
console.log("Staging paths and locked Linux image libraries verified.");
