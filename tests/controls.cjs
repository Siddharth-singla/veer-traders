const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const host = "http://127.0.0.1:3181";
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all(
      [390, 1366].map(async (width) => {
        const mobile = width === 390;
        const page = await browser.newPage({
          viewport: { width, height: mobile ? 780 : 900 },
          hasTouch: mobile,
          isMobile: mobile,
        });
        page.setDefaultTimeout(5000);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.route("**/*", (r) =>
          r
            .request()
            .url()
            .startsWith(host + "/") && r.request().method() === "GET"
            ? r.continue()
            : r.abort(),
        );
        const el = (s) => page.locator(s);
        const press = async (s) => {
          const target = typeof s === "string" ? el(s) : s;
          await (mobile ? target.tap() : target.click());
        };
        const goto = async (path) => {
          await page.goto(host + path);
          await page.waitForLoadState("load");
          await page.waitForTimeout(160);
        };
        const check = async () =>
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            page.url(),
          );
        const draft = async (s) => {
          const link = new URL(await el(s).getAttribute("href"));
          assert.equal(
            link.origin + link.pathname,
            "https://wa.me/919888021903",
          );
          return link.searchParams.get("text");
        };
        await goto("/");
        const cards = el(".tiles a"),
          routes = await cards.evaluateAll((as) => as.map((a) => a.pathname));
        const groups = el(".rail button");
        for (let i = 1; i < (await groups.count()); i++) {
          await press(groups.nth(i));
          assert.equal(
            await groups.nth(i).getAttribute("aria-pressed"),
            "true",
          );
          assert((await cards.count()) > 0);
          await check();
        }
        await press(groups.first());
        assert.equal(await cards.count(), routes.length);
        const first = await el(".rooms a").getAttribute("href");
        await press('[aria-label="Next room"]');
        assert.notEqual(await el(".rooms a").getAttribute("href"), first);
        await press('[aria-label="Previous room"]');
        assert.equal(await el(".rooms a").getAttribute("href"), first);
        await press('[aria-label="Dark theme"]');
        await el(".dark").waitFor();
        await press('[aria-label="Dark theme"]');
        for (const lang of ["hi", "pa", "en"]) {
          await page.selectOption('[aria-label="Language"]', lang);
          await el('.shop[lang="' + lang + '"]').waitFor();
          await check();
        }
        await el("input").fill("fridge");
        await press(".erase");
        assert.equal(await el("input").inputValue(), "");
        await el("input").fill("BPL");
        await press(el("[role=option]").filter({ hasText: "BPL" }).first());
        await page.waitForURL("**/products?brand=BPL");
        await el(".brandActions").waitFor();
        assert((await draft(".brandActions a")).includes("BPL"));
        await press(el(".brandActions button"));
        await el(".brandActions").waitFor({ state: "hidden" });
        await el("input").fill("zzzznohits");
        await press(".submitSearch");
        await el(".none").waitFor();
        await press(".none button");
        await cards.first().waitFor();
        await page.selectOption('[aria-label="Category group"]', "Cooling");
        assert((await cards.count()) < routes.length);
        await press(".filters button");
        assert.equal(await cards.count(), routes.length);
        await press('nav a[href="/brands"]');
        await el(".chips").waitFor();
        const chips = el(".chips button");
        const names = await chips.allTextContents();
        for (const name of names) {
          await press(page.getByRole("button", { name, exact: true }).first());
          await el(".brandActions a").filter({ hasText: name }).waitFor();
          assert((await draft(".brandActions a")).includes(name));
          assert(
            await el("#results").evaluate(
              (n) => n.getBoundingClientRect().top < innerHeight,
            ),
          );
          await check();
        }
        await press(el(".brandActions button"));
        await press(page.getByRole("button", { name: "BPL", exact: true }));
        await press('.tiles a[href*="air-conditioners"]');
        await el(".brandPreview").waitFor();
        assert(
          (await draft(".detail .primary")).includes("BPL Air Conditioners"),
        );
        let count = 0;
        for (const route of routes) {
          await goto(route);
          await check();
          const heading = await el(".detail h1").innerText();
          const initial = await draft(".detail .primary");
          assert(initial.includes(heading), heading);
          assert.equal(
            await el(".detail .call").getAttribute("href"),
            "tel:+919888021903",
          );
          for (const name of await chips.allTextContents()) {
            const chip = page
              .getByRole("button", { name, exact: true })
              .first();
            await press(chip);
            await el(".brandPreview p")
              .filter({ hasText: name + " " + heading })
              .waitFor();
            assert.equal(
              await draft(".detail .primary"),
              await el(".brandPreview p").textContent(),
            );
            await check();
            count++;
          }
          if (await chips.count()) {
            await press(chips.last());
            await el(".brandPreview").waitFor({ state: "hidden" });
            assert.equal(await draft(".detail .primary"), initial);
          }
        }
        await press(".back");
        await page.waitForURL("**/products");
        await press('nav a[href="/contact"]');
        await el("textarea").first().fill("Test & price?");
        assert((await draft(".question .primary")).endsWith("Test & price?"));
        assert(
          (await el(".contact .directions").getAttribute("href")).startsWith(
            "https://www.google.com/maps/dir/",
          ),
        );
        await press("header .logo");
        await page.waitForURL(host + "/");
        await goto("/sign-in");
        await press("form.login button");
        assert(
          await el("input[type=password]").evaluate((n) => !n.validity.valid),
        );
        await press('form.login a[href="/products"]');
        await page.waitForURL("**/products");
        await goto("/missing-test-url");
        await press('a[href="/products"]');
        await page.waitForURL("**/products");
        assert.deepEqual(errors, []);
        console.log({
          width,
          categories: routes.length,
          brandChoices: count,
          directory: names.length,
        });
      }),
    );
  } finally {
    await browser.close();
  }
})();
