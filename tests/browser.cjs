const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const host = process.env.TEST_HOST || "http://127.0.0.1:3180";
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await b.newPage();
    page.on("pageerror", (e) => console.error(e.message));
    await page.route("**/*", (r) =>
      r.request().url().startsWith(host) ? r.continue() : r.abort(),
    );
    for (const w of [1366, 390, 320]) {
      await page.setViewportSize({ width: w, height: 920 });
      for (let url of [
        "/",
        "/products",
        "/brands",
        "/contact",
        "/products/refrigerators",
      ]) {
        await page.goto(host + url, { waitUntil: "networkidle" });
        if (url === "/") await page.screenshot({ path: w + ".png" });
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
          url,
        );
        if (w !== 320) {
          await page.addScriptTag({
            path: require.resolve("axe-core/axe.min.js"),
          });
          const v = await page.evaluate(async () =>
            (await axe.run()).violations.map((x) => [x.id, x.nodes[0].target]),
          );
          assert.deepEqual(v, [], url);
        }
        if (url === "/products") {
          await page.fill("input", "no-such-item");
          assert.equal(await page.locator(".tiles a").count(), 0);
          await page.fill("input", "fridge");
          assert.equal(await page.locator(".tiles a").count(), 1);
          await page.selectOption("[aria-label=Brand]", "LG");
          assert.equal(await page.locator(".tiles a").count(), 1);
        }
        if (url === "/contact") {
          await page.fill("textarea", "test & hi?");
          assert.equal(
            new URL(
              await page.getAttribute(".primary", "href"),
            ).searchParams.get("text"),
            "Hello Veer Traders, Morinda. test & hi?",
          );
        }
        if (url.includes("refrigerators")) {
          await page.getByRole("button", { name: "LG", exact: true }).click();
          assert.match(
            decodeURIComponent(await page.getAttribute(".primary", "href")),
            /LG Refrigerators/,
          );
        }
        if (url === "/") {
          await page.keyboard.press("Tab");
          assert.equal(
            await page.evaluate(() => document.activeElement.className),
            "skip",
          );
          assert.equal(
            JSON.parse(
              await page.locator('[type="application/ld+json"]').innerText(),
            ).name,
            "Veer Traders",
          );
        }
      }
    }
    let sitemap = await (await fetch(host + "/sitemap.xml")).text();
    for (let [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const res = await fetch(url);
      assert.equal(res.status, 200);
      assert.equal(
        new URL((await res.text()).match(/rel="canonical" href="([^"]+)"/)[1])
          .href,
        url,
      );
    }
    assert.equal((await fetch(host + "/constructor")).status, 404);
    assert.equal((await fetch(host + "/bad-route")).status, 404);
    assert.equal(
      (await fetch(host + "/api/contact", { method: "POST" })).status,
      503,
    );
    await page.goto(host, { waitUntil: "networkidle" });
    await page.click('[aria-label="Dark theme"]');
    await page.selectOption("[aria-label=Language]", "pa");
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.getAttribute(".site", "lang"), "pa");
    assert.ok(await page.locator(".dark").count());
    console.log("checks passed");
  } finally {
    await b.close();
  }
})();
