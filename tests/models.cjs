// Run after build. No accounts, credentials, network services or shop records required.
const { DatabaseSync } = require("node:sqlite"),
  { migrate } = require("../lib/migrations.mjs"),
  { chromium } = require("playwright-core"),
  fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  { spawn } = require("node:child_process"),
  assert = require("node:assert/strict");
(async () => {
  const file = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), "veer-test-")),
    "fixture.sqlite",
  );
  const db = new DatabaseSync(file);
  migrate(db);
  const brand = {
    id: "fixture",
    name: "Test Brand",
    visible: true,
    categories: ["fans"],
  };
  const data = {
    brands: [brand],
    items: ["A", "B"].map((letter, i) => ({
      id: letter,
      brandId: brand.id,
      category: "fans",
      name: "Fixture " + letter,
      model: letter + "11",
      slug: "fixture-" + letter.toLowerCase(),
      visible: true,
      description: "Test only",
      checked: "2026-01-01",
      price: 2 - i,
    })),
  };
  db.prepare("INSERT INTO catalogue VALUES (1,1,?)").run(JSON.stringify(data));
  const save = () =>
    db
      .prepare("UPDATE catalogue SET body=?,version=version+1")
      .run(JSON.stringify(data));
  data.brands = [];
  assert.throws(save, /Missing brand/);
  data.brands = [brand];
  const host = "http://127.0.0.1:3194";
  const server = spawn(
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
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    page.setDefaultTimeout(12000);
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(host + "/")
        ? r.continue()
        : r.abort(),
    );
    for (let i = 0; i < 50; i++) {
      if (server.exitCode !== null) throw Error("Fixture server stopped");
      if (
        await fetch(host + "/products").then(
          (r) => r.ok,
          () => false,
        )
      )
        break;
      await new Promise((r) => setTimeout(r, 150));
    }
    await page.goto(host + "/products", { waitUntil: "networkidle" });
    const cards = page.locator(".models a");
    assert.equal(await cards.count(), 2);
    assert.match(await cards.first().innerText(), /A11/);
    await page.selectOption('[aria-label="Sort models"]', "low");
    assert.match(await cards.first().innerText(), /B11/);
    await page.fill("input[type=search]", "A11");
    await cards.filter({ hasText: "B11" }).waitFor({ state: "hidden" });
    await cards.first().click();
    await page.waitForURL("**/products/fixture-a");
    const messages = await page
      .locator('a[href*="wa.me"]')
      .evaluateAll((nodes) =>
        nodes.map((n) => new URL(n.href).searchParams.get("text")),
      );
    assert(
      messages.some(
        (m) =>
          m.includes("Test Brand") &&
          m.includes("Fixture A") &&
          m.includes("A11"),
      ),
    );
    await page.goto(host + "/products");
    data.items[0].name = "Edited fixture";
    save();
    await cards.filter({ hasText: "Edited fixture" }).waitFor();
    data.items[0].visible = false;
    save();
    await cards
      .filter({ hasText: "Edited fixture" })
      .waitFor({ state: "hidden" });
    assert.equal(await cards.count(), 1);
    brand.visible = false;
    save();
    await cards.waitFor({ state: "hidden" });
    assert.equal((await fetch(host + "/products/fixture-b")).status, 404);
    assert(
      !(await (await fetch(host + "/brands")).text()).includes("Test Brand"),
    );
    data.items = [];
    data.brands = [];
    save();
    const again = new DatabaseSync(file, { readOnly: true });
    assert.deepEqual(
      JSON.parse(again.prepare("SELECT body FROM catalogue").get().body),
      data,
    );
    again.close();
    console.log(
      "Isolated model search, sorting, detail, WhatsApp, edit, hide, linked brand, removal and reopen passed.",
    );
  } finally {
    server.kill();
    db.close();
    await browser?.close();
  }
})();
