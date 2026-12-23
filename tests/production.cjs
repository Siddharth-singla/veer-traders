const assert = require("node:assert/strict");
const staging = process.argv.includes("--staging");
if (staging) assert(process.argv.includes("--domain"));
const production = process.argv.includes("--domain")
  ? "https://veertradersmorinda.in"
  : "https://veer-traders-morinda.veer-traders.workers.dev";
const preview = "https://veer-traders-review.veer-traders.workers.dev";
const netlify = "https://veer-traders-morinda.netlify.app";
async function get(url, status = 200) {
  const r = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(r.status, status, url);
  return r;
}
(async () => {
  for (const site of [netlify, production]) {
    const v = await (await get(site + "/api/catalog-version")).json();
    assert(Number.isInteger(v) && v > 0);
    console.log(site, "catalogue", v);
    await get(site + "/api/owner", 401);
    await get(site + "/owner", 404);
  }
  assert.match(
    await (await get(preview + "/robots.txt")).text(),
    /Disallow: \/\s*$/,
  );
  assert.match(
    await (await get(production + "/robots.txt")).text(),
    staging
      ? /Disallow: \/\s*$/
      : new RegExp("Sitemap: " + production + "/sitemap.xml"),
  );
  const xml = await (await get(production + "/sitemap.xml")).text();
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
  assert(
    urls.includes(production + "/contact") &&
      urls.includes(production + "/products"),
  );
  const titles = new Set();
  assert(!urls.includes(production + "/products/cat-induction-motor-8f1fbeac"));
  const moved = await get(
    production + "/products/cat-induction-motor-8f1fbeac?src=old",
    301,
  );
  assert.equal(
    moved.headers.get("location"),
    production + "/products/motors?src=old",
  );
  if (process.argv.includes("--domain")) {
    for (const alias of [
      "https://www.veertradersmorinda.in",
      "http://veertradersmorinda.in",
    ]) {
      const response = await get(alias + "/products/?q=water%20pump", 301);
      assert.equal(
        response.headers.get("location"),
        production + "/products?q=water%20pump",
      );
    }
  }
  async function check(url) {
    assert.equal(new URL(url).origin, production);
    assert(!/\/(api|owner|sign-in)(\/|$)/.test(new URL(url).pathname));
    const res = await get(url);
    assert.equal(
      Boolean(res.headers.get("x-robots-tag")?.includes("noindex")),
      staging,
    );
    const html = await res.text();
    assert(html.includes('rel="canonical" href="' + url + '"'));
    assert(
      html.includes(
        staging ? 'content="noindex,nofollow"' : 'content="index,follow"',
      ),
    );
    assert(!html.includes('"offline":true'));
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert(!titles.has(title), title);
    titles.add(title);
    const schema = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
    );
    if (url === production + "/") assert.equal(schema.url, production);
    else assert.equal(schema.itemListElement.at(-1).item, url);
  }
  for (let i = 0; i < urls.length; i += 3)
    await Promise.all(urls.slice(i, i + 3).map(check));
  console.log(
    titles.size,
    "public routes, titles, canonical URLs, schema and indexing passed",
  );
  for (const [path, status] of [
    ["/sign-in", 200],
    ["/owner", 404],
    ["/api/owner", 401],
    ["/missing-page", 404],
  ]) {
    const r = await get(production + path, status);
    assert.match(r.headers.get("x-robots-tag"), /noindex/);
  }
  const r = await fetch(production + "/api/contact", {
    method: "POST",
    headers: { origin: production, "content-type": "application/json" },
    body: "{}",
  });
  assert.equal(r.status, 400);
  console.log("Private pages, missing route and invalid form rejection passed");
})();
