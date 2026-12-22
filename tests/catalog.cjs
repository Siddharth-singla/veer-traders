const fs = require("node:fs"),
  assert = require("node:assert/strict"),
  cp = require("node:child_process"),
  path = require("node:path");
const cwd = fs.mkdtempSync(
  path.join(require("node:os").tmpdir(), "veer-check-"),
);
for (const f of ["products.json", "categories.json"])
  fs.copyFileSync(f, path.join(cwd, f));
const sample = {
  slug: "test-only",
  verified: true,
  name: "Example",
  brand: "Test",
  checked: "2026-01-01",
  category: "fans",
};
function run(op, file) {
  return cp.spawnSync(
    process.execPath,
    [path.resolve("catalog.mjs"), op, file],
    { cwd },
  ).status;
}
function check(rows, status) {
  fs.writeFileSync(path.join(cwd, "test.json"), JSON.stringify(rows));
  assert.equal(run("import", "test.json"), status);
}
check([sample], 0);
check([sample, sample], 1);
check([{ ...sample, price: -1 }], 1);
check([{ ...sample, photo: "../test.webp" }], 1);
check([{ ...sample, slug: "fans" }], 1);
check([{ ...sample, offer: "Example" }], 1);
assert.equal(run("export", "out.json"), 0);
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(cwd, "out.json"))), [
  sample,
]);
console.log("catalogue checks passed");
