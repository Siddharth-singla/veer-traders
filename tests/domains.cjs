const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const env = {
  EDGE_WORKER: "1",
  SITE_URL: "https://veer-traders-morinda.veer-traders.workers.dev",
};
const hosts = {};
const source = fs.readFileSync(require.resolve("../lib/site-hosts.ts"), "utf8");
require("node:vm").runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports: hosts, process: { env } },
);
const { workerOrigin, shopOrigin, wwwOrigin, trustedSite, mainSite } = hosts;
const redirect = (url, method = "GET") =>
  hosts.shopRedirect(new URL(url), method);
assert.equal(mainSite(), workerOrigin);
assert(trustedSite(workerOrigin) && trustedSite(shopOrigin));
assert(!trustedSite(wwwOrigin) && !trustedSite(shopOrigin + ".example.org"));
const path = "/products?q=water%20pump";
assert.equal(redirect(workerOrigin + path), null);
assert.equal(redirect(wwwOrigin + path), shopOrigin + path);
assert.equal(
  redirect("http://veertradersmorinda.in/contact/"),
  shopOrigin + "/contact",
);
assert.equal(redirect(wwwOrigin + "/api/contact", "POST"), null);
env.PRIMARY_DOMAIN = "veertradersmorinda.in";
assert.equal(mainSite(), shopOrigin);
assert.equal(redirect(workerOrigin + path), null);
env.REDIRECT_LEGACY = "yes";
assert.equal(redirect(workerOrigin + path, "HEAD"), shopOrigin + path);
assert.equal(
  redirect(workerOrigin + "/products/cat-induction-motor-8f1fbeac/?x=2"),
  shopOrigin + "/products/motors?x=2",
);
assert.equal(redirect(workerOrigin + "/api/owner"), null);
assert.equal(redirect(workerOrigin + "/api/contact", "POST"), null);
assert.equal(redirect(shopOrigin + path), null);
env.SITE_URL = "https://preview.example.org";
assert(!trustedSite(shopOrigin) && trustedSite(env.SITE_URL));
assert.equal(redirect(workerOrigin + path), null);
console.log(
  "Staging, primary domain, legacy redirects and preview isolation passed",
);
