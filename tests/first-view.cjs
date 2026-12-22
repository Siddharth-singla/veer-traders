// Sample meaningful paint and the full load separately. Do not retry failed samples.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const host = "https://veer-traders-morinda.netlify.app";
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  let failures = 0;
  try {
    for (const width of [390, 1366]) {
      const p = await b.newPage({
        viewport: { width, height: 844 },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      await p.addInitScript(() =>
        new PerformanceObserver(
          (list) => (window.lastPaint = list.getEntries().at(-1).startTime),
        ).observe({ type: "largest-contentful-paint", buffered: true }),
      );
      for (let run = 1; run <= 3; run++) {
        try {
          const response = await p.goto(host + "/", {
            waitUntil: "commit",
            timeout: 30000,
          });
          assert.equal(response.status(), 200);
          await p.locator("main h1").waitFor({ timeout: 15000 });
          await p.waitForFunction(
            () =>
              document.querySelector(".rooms img")?.naturalWidth &&
              document.querySelector(".logo img")?.naturalWidth === 135,
          );
          await p.waitForTimeout(400);
          const result = await p.evaluate(() => ({
            ttfb: Math.round(
              performance.getEntriesByType("navigation")[0].responseStart,
            ),
            paint: Math.round(window.lastPaint || 0),
            fits: document.documentElement.scrollWidth <= innerWidth,
            offline: document.body.innerText.includes(
              "temporarily unavailable",
            ),
          }));
          console.log(width, run, result);
          assert(result.fits && !result.offline);
          await p.waitForLoadState("load", { timeout: 45000 });
          console.log(
            "load",
            await p.evaluate(() =>
              Math.round(
                performance.getEntriesByType("navigation")[0].loadEventEnd,
              ),
            ),
          );
        } catch (e) {
          failures++;
          console.log(width, run, e.message.slice(0, 120));
        }
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
  assert.equal(failures, 0);
})();
