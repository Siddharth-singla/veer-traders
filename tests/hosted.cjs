// Read-only checks on the shop sites. No credentials or login attempts.
const assert = require("node:assert/strict"),
  { chromium } = require("playwright-core");
const host = process.argv[2];
assert(
  host === "https://veertradersmorinda.in" ||
    host === "https://veer-traders-review.veer-traders.workers.dev" ||
    host === "https://veer-traders-morinda.veer-traders.workers.dev" ||
    /^https:\/\/(review--)?veer-traders-morinda\.netlify\.app$/.test(host),
);
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(15000);
    const issues = [];
    p.on("pageerror", (e) => issues.push(e.name));
    // Browser request interception disables the HTTP cache, distorting repeat visits.
    p.on("request", (r) => {
      if (
        r.method() === "POST" &&
        r.url() === host + "/api/metric?event=view" &&
        !r.postData()
      )
        return;
      if (r.method() !== "GET" || !r.url().startsWith(host + "/"))
        issues.push("Unexpected request");
    });
    for (const path of [
      "/",
      "/products",
      "/brands",
      "/products/air-conditioners",
      "/contact",
      "/sign-in",
      "/owner",
      "/api/owner",
      "/sitemap.xml",
    ]) {
      const r =
        path.startsWith("/api/") || path.endsWith(".xml")
          ? await fetch(host + path, {
              redirect: "manual",
              signal: AbortSignal.timeout(30000),
            })
          : await p.goto(host + path, {
              waitUntil: "load",
              timeout: 45000,
            });
      const status = typeof r.status === "function" ? r.status() : r.status;
      console.log(path, status);
      assert.equal(
        status,
        path === "/owner" ? 404 : path === "/api/owner" ? 401 : 200,
      );
      if (path === "/sitemap.xml") {
        assert(
          (await r.text()).includes(
            (host.endsWith(".workers.dev") ||
            host === "https://veertradersmorinda.in"
              ? host
              : "https://veer-traders-morinda.netlify.app") + "/products",
          ),
        );
        continue;
      }
      if (path.startsWith("/api/") || path === "/owner") continue;
      if (path === "/") {
        assert(
          await p
            .locator("header .logo img")
            .evaluate(
              (img) => img.naturalWidth === 135 && img.naturalHeight === 147,
            ),
        );
        const photo = p.locator(".rooms img").first();
        await photo.waitFor();
        assert(
          await photo.evaluate((img) => img.naturalWidth > 0),
          "Hero photo failed",
        );
      }
      if (path === "/contact")
        assert.equal(await p.locator("form.callback [name=city]").count(), 1);
      if (path === "/brands")
        assert((await p.locator(".chips button").count()) > 0);
      if (path === "/sign-in")
        await p.locator("input[type=password]").waitFor();
      for (const width of [390, 1366]) {
        await p.setViewportSize({ width, height: 844 });
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if (path.includes("air-conditioners")) {
          const btn = p.locator(".chips button").first();
          const brand = (await btn.innerText()).trim();
          await btn.click();
          await p.locator(".brandPreview").waitFor();
          assert(
            new URL(
              await p.getAttribute(".detail .primary", "href"),
            ).searchParams
              .get("text")
              .includes(brand + " Air Conditioners"),
          );
          await btn.click();
          await p.locator(".brandPreview").waitFor({ state: "hidden" });
        }
      }
    }
    assert.deepEqual(issues, []);
    console.log("Hosted controls passed");
  } finally {
    await browser.close();
  }
})();
