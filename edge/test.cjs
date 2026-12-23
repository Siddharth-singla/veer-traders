const { Miniflare, Response } = require("miniflare"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  { chromium } = require("playwright-core");
const base = "https://veertradersmorinda.in";
let session,
  state = {
    version: 1,
    brands: [
      {
        id: "00000000-0000-4000-8000-000000000001",
        name: "Fixture Air",
        visible: true,
        categories: ["air-conditioners"],
      },
    ],
    items: [],
  },
  messages = [
    {
      id: 8,
      consent_at: new Date().toISOString(),
      name: "Example",
      phone: "9000000000",
      message: "Mock request",
    },
  ];
const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "fixture",
        manifest: {
          mainModule: "worker.js",
          modules: {
            "worker.js": {
              type: "esm",
              contents: fs
                .readFileSync("dist-edge/worker.js", "utf8")
                .replace(
                  /catch\{([a-zA-Z_$]+)=Response.json\(\{error:"Shop unavailable/,
                  'catch(err){console.error(err);$1=Response.json({error:"Shop unavailable',
                ),
            },
          },
        },
        compatibilityDate: "2026-12-01",
        compatibilityFlags: ["nodejs_compat", "fetch_redirect_error"],
        env: Object.fromEntries(
          Object.entries({
            EDGE_WORKER: "1",
            VEER_STORAGE: "supabase",
            VEER_SERVER_KEY: "0".repeat(64),
            VEER_PUBLISHABLE_KEY: "fixture",
            SUPABASE_URL: "https://fixture.supabase.co",
            SITE_URL: base,
            PRIMARY_DOMAIN: "veertradersmorinda.in",
            PUBLIC_GA4_ID: "G-0000000000",
            CONTACT_ENABLED: "yes",
          }).map(([k, value]) => [k, { type: "text", value }]),
        ),
      },
      dev: {
        outboundService: {
          type: "fetcher",
          handler: async (req) => {
            assert.equal(new URL(req.url).host, "fixture.supabase.co");
            let data = await req.json();
            if (req.url.endsWith("veer-preview-login")) {
              if (data.password !== "test")
                return new Response(null, { status: 401 });
              session = data.next;
              return new Response(null, { status: 204 });
            }
            const { op, args } = data;
            const ok = !!session && args.session === session;
            if (op === "catalogue") return Response.json(state);
            if (op === "version") return Response.json(state.version);
            if (op === "contact") return Response.json(true);
            if (op === "check") return Response.json(ok);
            if (!ok) return Response.json(null);
            if (op === "owner") return Response.json(state);
            if (op === "inbox") return Response.json(messages);
            if (op === "deleteEnquiry") {
              messages = messages.filter((m) => m.id !== args.id);
              return Response.json(true);
            }
            if (op === "save") {
              state = args.state;
              return Response.json(true);
            }
            if (op === "logout") {
              session = null;
              return Response.json(true);
            }
            throw Error(op);
          },
        },
      },
    },
  ],
});
(async () => {
  let b;
  try {
    await mf.ready;
    const get = (path) => mf.dispatchFetch(base + path);
    assert.equal((await get("/owner")).status, 404);
    assert.equal((await get("/api/owner")).status, 401);
    assert.equal((await get("/products")).status, 200);
    b = await chromium.launch({ channel: "chrome" });
    for (const width of [390, 1366]) {
      const p = await b.newPage({
        viewport: { width, height: 860 },
        hasTouch: width === 390,
      });
      p.setDefaultTimeout(5500);
      let errors = [];
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.log(e.message.slice(0, 160));
      });
      let tags = 0;
      await p.route("**/*", async (r) => {
        const req = r.request(),
          u = new URL(req.url());
        if (u.hostname === "www.googletagmanager.com") {
          tags++;
          return r.fulfill({
            contentType: "application/javascript",
            body: "/* mock */",
          });
        }
        if (u.origin !== base) return r.abort();
        const file = "dist-edge/static" + u.pathname;
        if (/^\/[\w.-]+$/.test(u.pathname) && fs.existsSync(file))
          return r.fulfill({ path: file });
        const res = await mf.dispatchFetch(u.href, {
          method: req.method(),
          headers: await req.allHeaders(),
          body: req.postDataBuffer() || undefined,
        });
        return r.fulfill({
          status: res.status,
          headers: Object.fromEntries(res.headers),
          body: Buffer.from(await res.arrayBuffer()),
        });
      });
      await p.goto(base + "/products?q=private");
      await p.getByRole("button", { name: "Decline", exact: true }).click();
      await p.reload();
      await p.locator(".gaPref button").click();
      assert.equal(tags, 0);
      await p.getByRole("button", { name: "Allow", exact: true }).click();
      await p.waitForFunction(() => window.dataLayer?.length >= 4);
      assert(
        await p.evaluate(() => {
          const entries = window.dataLayer;
          const defaults = entries.findIndex(
            (a) => a[0] === "set" && a[1].send_page_view === false,
          );
          return (
            defaults >= 0 &&
            defaults < entries.findIndex((a) => a[0] === "js") &&
            !JSON.stringify(entries).includes("private")
          );
        }),
      );
      const views = () =>
        p.evaluate(() =>
          window.dataLayer
            .filter((a) => a[1] === "page_view")
            .map((a) => a[2].page_location),
        );
      assert.deepEqual(await views(), [base + "/products"]);
      await p.locator('nav a[href="/"]').click();
      await p.locator(".rooms img").first().waitFor();
      assert.deepEqual(await views(), [base + "/products", base + "/"]);
      assert.equal(tags, 1);
      await p.goto(base + "/sign-in");
      assert.equal(await p.locator(".gaPref,.gaChoice").count(), 0);
      assert.equal(tags, 1);
      await p.goto(base + "/products");
      await p.locator(".gaPref button").click();
      await p.getByRole("button", { name: "Decline", exact: true }).click();
      await p.waitForFunction(() => window["ga-disable-G-0000000000"] === true);
      await p.reload();
      assert.equal(tags, 2);
      console.log(
        width,
        "analytics consent, clean SPA views, sign-in exclusion and revocation passed",
      );
      await p.locator('nav a[href="/"]').click();
      await p.locator(".rooms img").first().waitFor();
      await p.locator('nav a[href="/products"]').click();
      await p
        .locator('.categoryCard[href="/products/air-conditioners"]')
        .click();
      await p.locator(".detail").waitFor();
      const chip = p.locator(".detail .chips button").first();
      await chip.click();
      await p.locator(".brandPreview").waitFor();
      assert.equal(new URL(p.url()).searchParams.get("brand"), "Fixture Air");
      const enquiry = new URL(
        await p.locator(".detail .primary").getAttribute("href"),
      );
      assert.match(
        enquiry.searchParams.get("text"),
        /Fixture Air Air Conditioners/,
      );
      await chip.click();
      await p.locator(".brandPreview").waitFor({ state: "hidden" });
      assert(!new URL(p.url()).searchParams.has("brand"));
      await p.locator('nav a[href="/contact"]').click();
      await p.locator("form.callback").waitFor();
      await p.goto(base + "/sign-in");
      await p.waitForTimeout(350);
      await p.fill("[name=password]", "test");
      await p.getByRole("button", { name: "Sign in" }).click();
      await p.locator(".inbox summary").waitFor();
      await p.waitForTimeout(200);
      await p.locator(".inbox summary").click();
      if (messages.length) {
        p.once("dialog", (d) => d.dismiss());
        await p.locator(".inbox button").click();
        assert.equal(messages.length, 1);
        p.once("dialog", (d) => d.accept());
        await p.locator(".inbox button").click();
        await p.getByText("No enquiries yet.").waitFor();
        assert.equal(messages.length, 0);
        await p.waitForLoadState("load");
      }
      await p.getByRole("button", { name: /Brands/ }).click();
      await p.getByRole("button", { name: "Add brand" }).click();
      await p.getByLabel("Brand name").fill("Fixture" + width);
      await p.locator("dialog summary").click();
      const newName = p.getByLabel("New category name");
      await newName.fill("Microwave oven");
      assert.equal(
        await p.locator(".newCategory select").first().inputValue(),
        "Kitchen",
      );
      await p.locator('.iconSample [data-illustration="oven"]').waitFor();
      await newName.fill("Category" + width);
      await p.getByRole("button", { name: "Add category" }).click();
      await p
        .getByText("Choose an illustration for this category.")
        .first()
        .waitFor();
      await p.getByLabel("Illustration", { exact: true }).selectOption("phone");
      await p.getByRole("button", { name: "Add category" }).click();
      await p.getByRole("button", { name: "Save brand" }).click();
      await p.locator("dialog").waitFor({ state: "hidden" });
      assert(state.brands.some((x) => x.name === "Fixture" + width));
      const savedBrand = p
        .locator("article")
        .filter({ hasText: "Fixture" + width });
      assert.match(await savedBrand.innerText(), /\b1 category\b/);
      await savedBrand.getByText("Category" + width, { exact: true }).waitFor();
      await p.getByLabel("Search records").fill("Category" + width);
      assert.equal(await p.locator("article").count(), 1);
      assert(
        state.custom.some(
          (c) =>
            c.name === "Category" + width &&
            c.group === "Electronics" &&
            c.icon === "phone",
        ),
      );
      assert(
        !(await (await get("/products")).text()).includes("Fixture" + width),
      );
      await p.locator(".manageCategories summary").click();
      await p
        .getByLabel("Category to manage")
        .selectOption({ label: "Category" + width });
      const remove = p.getByRole("button", { name: "Remove category" });
      assert(await remove.isDisabled());
      await p.getByLabel("Category title").fill("Changed" + width);
      await p
        .locator(".manageCategories select[name=group]")
        .selectOption("Kitchen");
      await p.getByLabel("Category illustration").selectOption("toast");
      p.once("dialog", (d) => d.accept());
      await p.getByRole("button", { name: "Save category" }).click();
      await p
        .getByText("Changed" + width, { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      assert(
        state.custom.some(
          (c) =>
            c.name === "Changed" + width &&
            c.icon === "toast" &&
            c.group === "Kitchen",
        ),
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.getByRole("button", { name: "Sign out" }).click();
      await p.waitForURL("**/sign-in");
      assert.equal(session, null);
      assert.deepEqual(errors, []);
      console.log(
        width,
        "store, sign in, private inbox, brand/category, hidden data and logout passed",
      );
      await p.close();
    }
  } finally {
    await b?.close();
    await mf.dispose();
  }
})();
