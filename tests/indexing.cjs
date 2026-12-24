const assert = require("node:assert/strict");
const host = "https://veertradersmorinda.in";
(async () => {
  const read = async (path) => {
    const r = await fetch(host + path, {
      redirect: "error",
      signal: AbortSignal.timeout(35000),
    });
    assert.equal(r.status, 200, path);
    assert(!/noindex/i.test(r.headers.get("x-robots-tag") || ""), path);
    return r.text();
  };
  assert((await read("/robots.txt")).includes(host + "/sitemap.xml"));
  const urls = [
    ...(await read("/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g),
  ].map((m) => new URL(m[1]));
  assert(urls.length >= 17);
  const titles = new Set(),
    desc = new Set();
  for (const url of urls) {
    assert.equal(url.origin, host);
    const html = await read(url.pathname);
    assert(!/<meta name="robots" content="[^"]*noindex/i.test(html), url.href);
    const link = html.match(/<link rel="canonical" href="([^"]+)"/);
    assert(link && new URL(link[1]).href === url.href, url.href);
    const schema = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
    );
    assert.equal(
      schema["@type"],
      url.pathname === "/" ? "ElectronicsStore" : "BreadcrumbList",
    );
    if (url.pathname === "/") {
      assert.equal(schema.telephone, "+919888021903");
      assert(schema.hasMap.includes("query_place_id="));
      assert.equal(schema.address.addressLocality, "Morinda");
      assert(html.includes("near More Store"));
    }
    if (
      url.pathname.startsWith("/products/") &&
      html.includes('class="shopGuide"')
    ) {
      const guide = html.split('class="shopGuide"')[1].split("</section>")[0];
      assert(guide.includes('href="/contact"'));
      for (const [, target] of guide.matchAll(/href="([^"]+)"/g)) {
        assert(
          urls.some((x) => x.pathname === target && target !== url.pathname),
          target,
        );
      }
    }
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    desc.add(html.match(/<meta name="description" content="([^"]+)"/)[1]);
  }
  assert.equal(titles.size, urls.length);
  assert.equal(desc.size, urls.length);
  console.log(
    urls.length,
    "indexable pages with unique metadata, matching canonical URLs and valid JSON-LD",
  );
})();
