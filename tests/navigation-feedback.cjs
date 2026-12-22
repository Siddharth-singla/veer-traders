const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const host = "http://127.0.0.1:3181";
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) => {
      const u = r.request().url();
      if (!u.startsWith(host + "/") || r.request().resourceType() === "script")
        return r.abort();
      if (u === host + "/products")
        return new Promise((res) => setTimeout(res, 1200)).then(() =>
          r.continue(),
        );
      return r.continue();
    });
    await p.goto(host);
    const notice = p.locator("#page-wait");
    await p.evaluate(() => {
      document.addEventListener("click", () => {
        requestAnimationFrame(() => {
          const n = document.getElementById("page-wait");
          if (n?.getBoundingClientRect().height)
            sessionStorage.setItem("notice", n.textContent);
        });
      });
    });
    await p.locator('nav a[href="/products"]').tap();
    await p.waitForURL(host + "/products");
    assert.equal(
      await p.evaluate(() => sessionStorage.getItem("notice")),
      "Loading…",
    );
    await notice.waitFor({ state: "hidden" });
    await p.unrouteAll();
    await p.reload({ waitUntil: "networkidle" });
    await p.locator('nav a[href="/brands"]').focus();
    await p.keyboard.press("Enter");
    await p.locator(".navProgress").waitFor({ timeout: 300 });
    await p.waitForURL("**/brands");
    await p.locator(".navProgress").waitFor({ state: "hidden" });
    assert.equal(await p.evaluate(() => document.activeElement.id), "main");
    await p.locator('nav a[href="/products"]').click();
    await p.waitForURL("**/products");
    assert.equal(await p.locator("#page-wait").count(), 0);
    await p.fill("input[type=search]", "refrigerator");
    await p.selectOption('[aria-label="Category group"]', "Cooling");
    await p.selectOption('[aria-label="Brand"]', "Daikin");
    await p.locator(".filters button").click();
    assert.equal(await p.locator(".categoryCard").count(), 13);
    assert.equal(await p.inputValue("input[type=search]"), "");
    await p.locator('.categoryCard[href="/products/refrigerators"]').click();
    await p.locator(".detail img").evaluate((i) => i.decode());
    await p.reload({ waitUntil: "networkidle" });
    assert.match(await p.title(), /Refrigerators/);
    assert.deepEqual(errors, []);
    console.log(
      "Slow first click, keyboard feedback, focus, reduced motion, filters and direct reload passed.",
    );
  } finally {
    await b.close();
  }
})();
