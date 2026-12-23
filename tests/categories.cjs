const assert = require("node:assert/strict"),
  { chromium } = require("playwright-core");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 1366]) {
      const page = await b.newPage({
        viewport: { width, height: 870 },
        hasTouch: width === 390,
      });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await page.goto(
        process.argv.includes("--domain")
          ? "https://veertradersmorinda.in/products"
          : "https://veer-traders-morinda.veer-traders.workers.dev/products",
      );
      const icons = page.locator(".categoryCard svg.appliance");
      const data = await icons.evaluateAll((nodes) =>
        nodes.map((n) => [n.dataset.illustration, n.children.length]),
      );
      console.log(width, data.length, data.map((x) => x[0]).join(","));
      assert(data.length >= 28 && data.every(([id, count]) => id && count > 2));
      assert.equal(new Set(data.map((x) => x[0])).size, 28);
      if (width === 1366)
        await page
          .locator(".categoryCard")
          .first()
          .locator("..")
          .screenshot({ path: "../../work/production-icons.png" });
      for (const [group, kinds] of Object.entries({
        Electronics: ["inverter"],
        Kitchen: [
          "mixer",
          "oven",
          "toast",
          "hood",
          "egg",
          "blender",
          "cooktop",
        ],
        Heating: ["heater"],
        Entertainment: ["speakers", "televisions"],
        Electrical: [
          "cable",
          "socket",
          "starter",
          "changeover",
          "pump",
          "motors",
          "battery",
        ],
      })) {
        await page
          .getByLabel("Category group", { exact: true })
          .selectOption(group);
        for (const kind of kinds)
          await page
            .locator('.categoryCard [data-illustration="' + kind + '"]')
            .waitFor({ timeout: 4000 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      await page.locator(".categoryCard").first().click();
      await page.locator(".detail .appliance").waitFor({ timeout: 6000 });
      assert.deepEqual(errors, []);
      console.log(width, "filters, illustrations, details and overflow passed");
      await page.close();
    }
  } finally {
    await b.close();
  }
})();
