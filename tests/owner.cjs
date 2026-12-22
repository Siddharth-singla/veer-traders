const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  cp = require("node:child_process");
const { provision, connect, rotate } = require("../lib/vault.mjs");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "veer-owner-test-"));
const file = path.join(dir, "test.sqlite");
const secret = provision(file, require("../categories.json"), []);
const host = "http://127.0.0.1:3194";
let server;
async function start() {
  server = cp.spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3194",
    ],
    {
      env: { ...process.env, VEER_DB: file, SITE_URL: "", CONTACT_ENABLED: "" },
      stdio: "inherit",
    },
  );
  for (let i = 0; i < 50; i++) {
    await new Promise((r) => setTimeout(r, 200));
    if (server.exitCode !== null) throw Error("Port unavailable");
    try {
      if ((await fetch(host + "/sign-in")).ok) return;
    } catch {}
  }
  throw Error("Server failed");
}
const stop = () =>
  new Promise((resolve) => {
    if (!server || server.exitCode !== null) return resolve();
    server.once("exit", resolve);
    server.kill();
  });
(async () => {
  let browser;
  try {
    await start();
    const post = (body, cookie = "", origin = host) =>
      fetch(host + "/api/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin, cookie },
        body: JSON.stringify(body),
      });
    for (const action of ["brand", "product", "delete", "deleteEnquiry", "logout"])
      assert.equal((await post({ action })).status, 401);
    assert.equal((await post({ action: "login", key: "wrong" })).status, 401);
    browser = await chromium.launch({ channel: "chrome" });
    const page = await browser.newPage({
      viewport: { width: 390, height: 850 },
    });
    page.setDefaultTimeout(6000);
    page.on("dialog", (d) => d.accept());
    page.on("pageerror", (err) => console.log(err.message));
    page.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname);
    });
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const field = (name) => page.getByLabel(name, { exact: true });
    const save = async (kind) => {
      await button("Save " + kind);
      await page.locator("dialog").waitFor({ state: "hidden" });
    };
    const password = require("node:crypto").randomBytes(24).toString("hex");
    const publicPage = await browser.newPage();
    await publicPage.goto(host + "/brands", { waitUntil: "networkidle" });
    assert.equal((await fetch(host + "/owner")).status, 404);
    assert.equal((await post({ action: "password", password })).status, 401);
    const login = async (first = false) => {
      await page.goto(host + "/sign-in", { waitUntil: "networkidle" });
      await page.fill("[name=password]", first ? secret : password);
      await button("Sign in");
      if (first) {
        await page.locator("[name=repeat]").waitFor();
        await page.fill("[name=password]", password);
        await page.fill("[name=repeat]", password);
        await button("Save password");
      }
      await page
        .getByRole("button", { name: "Add product", exact: true })
        .waitFor();
    };
    await login(true);
    assert.equal((await post({ action: "login", key: secret })).status, 401);
    assert.equal((await post({ action: "login", key: "bad" })).status, 401);
    const cookie = (await page.context().cookies())
      .map((c) => c.name + "=" + c.value)
      .join("; ");
    assert.equal(
      (await post({ action: "brand" }, cookie, "https://example.invalid"))
        .status,
      403,
    );
    assert.equal(
      (
        await post(
          {
            action: "brand",
            version: 1,
            name: " ",
            categories: [],
            visible: true,
          },
          cookie,
        )
      ).status,
      400,
    );
    const brands = () => page.getByRole("button", { name: /^Brands/ }).click();
    const products = () =>
      page.getByRole("button", { name: /^Products/ }).click();
    await brands();
    if (process.env.CAPTURE_DIR) {
      await page.setViewportSize({ width: 1250, height: 810 });
      await page.screenshot({
        path: path.join(process.env.CAPTURE_DIR, "brands.png"),
      });
      await page.setViewportSize({ width: 390, height: 850 });
      await products();
      await button("Add product");
      await page.screenshot({
        path: path.join(process.env.CAPTURE_DIR, "entry.png"),
      });
      await button("Cancel");
      await brands();
    }
    await button("Add brand");
    await field("Brand name").fill("FixtureBrand");
    await page.locator("dialog summary").click();
    await field("New category name").fill("Fixture Category");
    await button("Add category");
    assert(await page.locator("[name=newCategory]").isChecked());
    await field("Show brand on the public site").check();
    await save("brand");
    await publicPage
      .getByRole("button", { name: "FixtureBrand", exact: true })
      .waitFor({ timeout: 11000 });
    console.log("live brand appeared in already-open independent tab");
    await products();
    await button("Add product");
    await field("Product name").fill("FixtureFan");
    await page
      .locator("dialog select")
      .first()
      .selectOption({ label: "FixtureBrand" });
    await page
      .locator("dialog select[name=category]")
      .selectOption({ label: "Fixture Category" });
    await field("Model").fill("T42");
    await field("Description").fill("FixtureDetails");
    await page.locator("[type=file]").setInputFiles("public/kitchen.webp");
    await page.locator("[name=rights]").check();
    await field("Show product on the public site").check();
    await save("product");
    await page.getByText("Product saved.", { exact: false }).waitFor();
    const db = connect(file);
    function state() {
      return JSON.parse(db.prepare("SELECT body FROM catalogue").get().body);
    }
    const item = state().items[0],
      id = item.brandId,
      url = "/products/" + item.slug;
    const html = async (p) => (await fetch(host + p)).text();
    const custom = state().custom[0];
    assert.equal(item.category, custom.slug);
    assert((await html("/products")).includes(custom.name));
    assert((await html("/products/" + custom.slug)).includes("FixtureBrand"));
    assert((await html("/sitemap.xml")).includes(custom.slug));
    assert((await html("/brands")).includes("FixtureBrand"));
    assert((await html("/sitemap.xml")).includes(url));
    assert((await html(url)).includes("FixtureDetails"));
    assert((await html(url)).includes("FixtureBrand%20FixtureFan%20T42"));
    assert.equal((await fetch(host + "/api/images/" + item.id)).status, 200);
    assert.equal(
      (await post({ action: "delete", kind: "brand", id, version: 3 }, cookie))
        .status,
      409,
    );
    assert.equal(
      (
        await post(
          { action: "delete", kind: "product", id: item.id, version: 2 },
          cookie,
        )
      ).status,
      409,
    );
    console.log(
      "create, validation, authorization, conflict, public product and photo passed",
    );
    await button("Edit FixtureFan");
    await field("Product name").fill("RevisedFan");
    await page.locator("input[type=number]").fill("123");
    await page.locator("[name=confirmed]").check();
    await field("Show product on the public site").uncheck();
    await save("product");
    assert(!(await html("/products")).includes("RevisedFan"));
    assert.equal((await fetch(host + url)).status, 404);
    assert.equal((await fetch(host + "/api/images/" + item.id)).status, 404);
    await button("Edit RevisedFan");
    await field("Show product on the public site").check();
    await page.locator("[name=confirmed]").check();
    await save("product");
    await brands();
    await field("Search records").fill("FixtureBrand");
    await button("Edit FixtureBrand");
    assert(
      await page.getByRole("button", { name: "Remove brand" }).isDisabled(),
    );
    await field("Brand name").fill("RevisedBrand");
    await field("Show brand on the public site").uncheck();
    await save("brand");
    for (const p of ["/brands", "/products", "/products/fans", "/sitemap.xml"])
      assert(!/RevisedBrand|RevisedFan|fixturefan-/.test(await html(p)), p);
    await button("Edit RevisedBrand");
    await field("Show brand on the public site").check();
    await save("brand");
    assert((await html(url)).includes("RevisedBrand%20RevisedFan%20T42"));
    await button("Sign out");
    await page.locator("[name=password]").waitFor();
    assert.equal((await post({ action: "delete" }, cookie)).status, 401);
    await stop();
    await start();
    assert((await html(url)).includes("RevisedFan"));
    await login();
    console.log("edits, hiding, reactivation, logout, durability passed");
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const check = async () => {
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      const problems = await page.evaluate(async () =>
        (await axe.run()).violations.map((x) => [x.id, x.nodes[0].target]),
      );
      assert.deepEqual(problems, []);
    };
    await check();
    const details = await browser.newPage();
    await details.goto(host + url, { waitUntil: "networkidle" });
    await button("Edit RevisedFan");
    await check();
    await button("Remove product");
    await page.locator("dialog").waitFor({ state: "hidden" });
    await details
      .getByRole("heading", { name: "Page not found", exact: true })
      .waitFor({ timeout: 11000 });
    await brands();
    await publicPage
      .getByRole("button", { name: "RevisedBrand", exact: true })
      .waitFor({ timeout: 11000 });
    await button("Edit RevisedBrand");
    await button("Remove brand");
    await page.locator("dialog").waitFor({ state: "hidden" });
    await publicPage
      .getByRole("button", { name: "RevisedBrand", exact: true })
      .waitFor({ state: "hidden", timeout: 11000 });
    assert.equal(
      await publicPage.getByRole("button", { name: "FixtureBrand" }).count(),
      0,
    );
    assert(!state().brands.find((b) => b.id === id));
    assert.equal(state().items.length, 0);
    assert(!(await html("/sitemap.xml")).includes(custom.slug));
    assert.equal((await fetch(host + url)).status, 404);
    assert.equal((await fetch(host + "/api/images/" + item.id)).status, 404);
    const current = (await page.context().cookies())
      .map((c) => c.name + "=" + c.value)
      .join("; ");
    rotate(db);
    assert.equal((await post({ action: "delete" }, current)).status, 401);
    assert.equal((await post({ action: "login", key: secret })).status, 401);
    for (let i = 0; i < 7; i++) await post({ action: "login", key: "wrong" });
    assert.equal((await post({ action: "login", key: "wrong" })).status, 429);
    const backupFile = path.join(dir, "backup.sqlite");
    cp.execFileSync(process.execPath, [
      "manage.mjs",
      "backup",
      file,
      backupFile,
    ]);
    const copy = connect(backupFile);
    assert.equal(
      copy.prepare("PRAGMA integrity_check").get().integrity_check,
      "ok",
    );
    copy.close();
    db.close();
    console.log("removal and accessibility passed");
  } finally {
    if (browser) await browser.close();
    await stop();
  }
})();
