const assert = require("node:assert/strict"),
  { chromium } = require("playwright-core");
const host = process.argv[2] || "http://127.0.0.1:3181";
const baseline = process.argv.includes("--baseline");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 1366]) {
      const p = await b.newPage({
        viewport: { width, height: 844 },
        isMobile: width < 500,
        hasTouch: width < 500,
      });
      const requests = [],
        errors = [];
      p.on("request", (r) => {
        if (
          r.isNavigationRequest() ||
          r.url().includes("_rsc=") ||
          r.url().includes("kitchen")
        )
          requests.push(r.url().split("?")[0]);
      });
      p.on("pageerror", (e) => errors.push(e.message));
      await p.addInitScript(() => {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            window.lastPaint = entry.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
      });
      await p.goto(host + "/products", { waitUntil: "load", timeout: 80000 });
      await p.waitForTimeout(600);
      console.log(
        width,
        "initial Products timing (ms)",
        await p.evaluate(() => ({
          paint: Math.round(window.lastPaint || 0),
          load: Math.round(
            performance.getEntriesByType("navigation")[0].loadEventEnd,
          ),
        })),
      );
      await p.evaluate(() => {
        document.addEventListener(
          "click",
          () => {
            window.startedAt = performance.now();
          },
          { capture: true },
        );
      });
      requests.length = 0;
      for (const path of [
        "/",
        "/products",
        "/brands",
        "/contact",
        "/products",
        "/products/refrigerators",
        "/",
      ]) {
        const selector = path.includes("refrigerators") ? ".tiles a" : "nav a";
        const target = p.locator(selector + '[href="' + path + '"]');
        const before = await p.locator("main h1").first().innerText();
        await target.scrollIntoViewIfNeeded();
        await (width < 500 ? target.tap() : target.click());
        await p.waitForFunction(
          ({ path, before }) =>
            location.pathname === path &&
            document.querySelector("main h1")?.innerText !== before &&
            document.querySelector("main h1"),
          { path, before },
          { timeout: 40000, polling: "raf" },
        );
        const shown = await p.evaluate(() =>
          Math.round(performance.now() - window.startedAt),
        );
        const img = p.locator(
          path === "/" ? ".rooms img" : ".detail figure img",
        );
        if (path === "/" || path.includes("refrigerators"))
          await img.evaluate((im) => im.decode());
        const ms = await p.evaluate(() =>
          Math.round(performance.now() - window.startedAt),
        );
        console.log(width, path, shown, ms);
        if (!baseline) {
          assert.equal(
            new URL(
              await p
                .locator("link[rel=canonical]")
                .first()
                .getAttribute("href"),
            ).pathname,
            path,
          );
          assert.equal(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
          assert.equal(
            (
              await p
                .locator("script[type='application/ld+json']")
                .first()
                .textContent()
            ).includes('"@type":"ElectronicsStore"'),
            path === "/",
          );
          assert.equal(await p.locator("#page-wait").count(), 0);
        }
      }
      console.log("Navigation requests:", requests.length);
      if (!baseline) {
        assert.deepEqual(requests, []);
        await p.goBack();
        await p.locator(".detail").waitFor();
        await p.goForward();
        await p.locator(".hero").waitFor();
        await p.waitForTimeout(600);
        assert.equal(await p.locator(".navProgress:visible").count(), 0);
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
