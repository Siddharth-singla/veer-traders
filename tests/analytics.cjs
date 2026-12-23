// Explicit live test. One consenting browser visit, no enquiries or owner credentials.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const origin = "https://veertradersmorinda.in";
const id = process.argv[2];
assert(/^G-[A-Z0-9]{10}$/.test(id) && process.argv.includes("--live"));
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    page.setDefaultTimeout(20000);
    const hits = [];
    let scripts = 0;
    page.on("request", (req) => {
      if (req.url().startsWith("https://www.googletagmanager.com/gtag/js"))
        scripts++;
    });
    page.on("response", (res) => {
      const u = new URL(res.url());
      if (
        !/(^|\.)google-analytics\.com$/.test(u.hostname) ||
        !u.pathname.endsWith("/collect")
      )
        return;
      for (const line of (res.request().postData() || "").split("\n")) {
        // Individual events can override a batch's shared URL and page title.
        const p = new URLSearchParams(u.search);
        for (const [key, value] of new URLSearchParams(line)) p.set(key, value);
        if (p.get("en") === "page_view")
          hits.push({
            ok: res.ok(),
            correct: p.get("tid") === id,
            path: p.get("dl"),
            privateQuery: (u.search + line).includes("vtcheck"),
          });
      }
    });
    await page.goto(origin + "/products?q=vtcheck");
    await page.locator(".gaChoice").waitFor();
    assert.equal(scripts, 0);
    await page.getByRole("button", { name: "Decline", exact: true }).click();
    await page.reload();
    await page.locator(".gaPref button").click();
    assert.equal(scripts, 0);
    assert.equal(hits.length, 0);
    await page.getByRole("button", { name: "Allow", exact: true }).click();
    await page.waitForFunction(() => window.dataLayer?.length > 3);
    await page.waitForTimeout(4000);
    await page.locator('nav a[href="/"]').click();
    await page.locator(".rooms img").first().waitFor();
    await page.waitForTimeout(11000);
    console.log({ scripts, hits });
    assert.equal(scripts, 1);
    assert.deepEqual(
      hits.map((h) => h.path),
      [origin + "/products", origin + "/"],
    );
    assert(hits.every((h) => h.ok && h.correct && !h.privateQuery));
    await page.goto(origin + "/sign-in");
    await page.locator("input[type=password]").waitFor();
    await page.waitForTimeout(1500);
    assert.equal(scripts, 1);
    assert.equal(hits.length, 2);
    console.log(
      "Decline, opt-in, clean page views and sign-in isolation passed",
    );
  } finally {
    await browser.close();
  }
})();
