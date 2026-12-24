const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const host = "http://127.0.0.1:3181";
  const issues = [];
  try {
    const page = await b.newPage();
    page.on("pageerror", (e) => issues.push(e.message));
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(host + "/")
        ? r.continue()
        : r.abort(),
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    const view = async (width) => page.setViewportSize({ width, height: 930 });
    for (const route of [
      "/",
      "/products",
      "/brands",
      "/products/refrigerators",
      "/products/fans",
      "/contact",
      "/sign-in",
    ]) {
      await view(1366);
      await page.goto(host + route, { waitUntil: "networkidle" });
      for (const width of [1366, 1024, 768, 390, 320]) {
        await view(width);
        const fail = await page.evaluate(() =>
          [
            document.documentElement.scrollWidth > innerWidth,
            ...[
              ...document.querySelectorAll(
                "header a,.intro a,.rail button,.rooms button,.lookup button,.categoryCard,.primary",
              ),
            ].map((el) => {
              const r = el.getBoundingClientRect(),
                x = r.left + r.width / 2,
                y = r.top + r.height / 2;
              if (
                !r.width ||
                r.top < 0 ||
                r.bottom > innerHeight ||
                x >= innerWidth - 22 ||
                el.closest(".rail")
              )
                return false;
              return (
                !el.contains(document.elementFromPoint(x, y)) &&
                el.outerHTML.slice(0, 55)
              );
            }),
          ].filter(Boolean),
        );
        if (fail.length) issues.push([route, width, fail]);
        if ([1366, 768, 390].includes(width) && process.env.CAPTURE_DIR)
          await page.screenshot({
            path: path.join(
              process.env.CAPTURE_DIR,
              (route.slice(1).replace("/", "-") || "home") + width + ".png",
            ),
          });
        if (width === 768) {
          await page.addScriptTag({
            path: require.resolve("axe-core/axe.min.js"),
          });
          const errors = await page.evaluate(async () =>
            (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
          );
          if (errors.length) issues.push([route, width, errors]);
        }
      }
    }
    await page.goto(host + "/products/air-conditioners", {
      waitUntil: "networkidle",
    });
    const enquiry = page.locator(".detail .primary");
    const initial = await enquiry.getAttribute("href");
    for (const width of [774, 390, 320, 1366]) {
      await page.setViewportSize({ width, height: 686 });
      for (const brand of ["BPL", "Daikin"]) {
        const chip = page.getByRole("button", { name: brand, exact: true });
        await chip.click();
        await page
          .getByRole("button", { name: brand, exact: true, pressed: true })
          .waitFor();
        assert.equal(await chip.getAttribute("aria-pressed"), "true");
        const draft = await page.locator(".brandPreview p").textContent();
        assert(draft.includes(brand + " Air Conditioners"));
        assert.equal(
          new URL(await enquiry.getAttribute("href")).searchParams.get("text"),
          draft,
        );
        assert((await enquiry.innerText()).includes(brand));
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      await page
        .getByRole("button", { name: "Daikin", exact: true })
        .press("Space");
      await page.locator(".brandPreview").waitFor({ state: "hidden" });
      assert.equal(await page.locator(".brandPreview").count(), 0);
      assert.equal(await enquiry.getAttribute("href"), initial);
    }
    await view(390);
    await page.goto(host, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Next room" }).click();
    await page.locator('.rooms a[href="/products/washing-machines"]').waitFor();
    await page.getByRole("button", { name: "Kitchen", exact: true }).click();
    assert.equal(await page.locator(".tiles a").count(), 1);
    await page.fill("input", "fridge");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/products/refrigerators");
    await page.getByRole("button", { name: "LG", exact: true }).click();
    await page
      .locator(".brandPreview p")
      .filter({ hasText: "LG Refrigerators" })
      .waitFor({ timeout: 2500 });
    assert.match(
      decodeURIComponent(await page.getAttribute(".primary", "href")),
      /LG Refrigerators/,
    );
    await page.click('[aria-label="Dark theme"]');
    await page.selectOption("[aria-label=Language]", "hi");
    await page.goto(host + "/products", { waitUntil: "networkidle" });
    assert.equal(await page.getAttribute(".shop", "lang"), "hi");
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const violations = await page.evaluate(async () =>
      (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
    );
    if (violations.length) issues.push(violations);
    const anon = await fetch(host + "/owner");
    assert.equal(anon.status, 404);
    assert.equal((await fetch(host + "/api/owner")).status, 401);
    assert.equal(
      (
        await fetch(host + "/api/owner", {
          method: "POST",
          headers: { origin: host, "Content-Type": "application/json" },
          body: '{"action":"brand"}',
        })
      ).status,
      401,
    );
    const xml = await (await fetch(host + "/sitemap.xml")).text(),
      titles = new Set(),
      desc = new Set();
    for (const [, url] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const html = await (await fetch(url)).text();
      titles.add(html.match(/<title>([^<]+)/)?.[1]);
      desc.add(html.match(/<meta name="description" content="([^"]+)/)?.[1]);
      const schema = JSON.parse(
        html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
      );
      assert.equal(
        schema["@type"],
        url === host + "/" ? "ElectronicsStore" : "BreadcrumbList",
      );
      if (schema.itemListElement)
        assert.equal(schema.itemListElement.at(-1).item, url);
    }
    assert(!titles.has(undefined) && !desc.has(undefined));
    assert.equal(titles.size, desc.size);
    console.log(
      titles.size,
      "unique metadata sets. Access and interactions OK.",
    );
    assert.deepEqual(issues, []);
    console.log("35 responsive views passed");
  } finally {
    await b.close();
  }
})();
