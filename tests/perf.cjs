const { chromium } = require("playwright-core");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const host = process.env.TEST_HOST || "http://127.0.0.1:3181";
    for (const path of ["/", "/products"]) {
      const runs = [];
      for (let i = 0; i < 3; i++) {
        const page = await b.newPage({
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 2,
          isMobile: true,
        });
        const c = await page.context().newCDPSession(page);
        await c.send("Network.enable");
        await c.send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 90,
          downloadThroughput: 500000,
          uploadThroughput: 150000,
        });
        await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await page.addInitScript(() => {
          window.metrics = { lcp: 0, cls: 0 };
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              window.metrics.lcp = Math.round(e.startTime);
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              if (!e.hadRecentInput) window.metrics.cls += e.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        await page.goto(host + path, { waitUntil: "networkidle" });
        runs.push(
          await page.evaluate(() => ({
            ...window.metrics,
            kb: Math.round(
              [
                ...performance.getEntriesByType("navigation"),
                ...performance.getEntriesByType("resource"),
              ].reduce((a, r) => a + r.transferSize, 0) / 1024,
            ),
          })),
        );
        await page.close();
      }
      console.log(path, JSON.stringify(runs));
    }
  } finally {
    await b.close();
  }
})();
