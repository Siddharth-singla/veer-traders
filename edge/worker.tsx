import { renderToReadableStream } from "react-dom/server.browser";
import { View } from "./view";
import { publicView } from "../lib/public-view";
import { number } from "../lib/shop";
import { storeMetadata } from "../lib/store-meta";
import { loadStore, rpc } from "../lib/remote";
import { owner, session } from "./owner";
import { POST as contact } from "../app/api/contact/route";
import { Buffer } from "node:buffer";
import {
  mainSite,
  shopOrigin,
  shopRedirect,
  productionWorker,
  trustedSite,
} from "../lib/site-hosts";
const isProduction = (origin: string) =>
  productionWorker() && origin === mainSite();
const clean = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
async function serve(req: Request) {
  const u = new URL(req.url),
    path = u.pathname.slice(1),
    origin = u.origin;
  const redirect = shopRedirect(u, req.method);
  if (redirect) return Response.redirect(redirect, 301);
  if (!trustedSite(origin))
    return new Response("Shop temporarily unavailable.", { status: 503 });
  if (path === "products/cat-induction-motor-8f1fbeac")
    return Response.redirect(origin + "/products/motors" + u.search, 301);
  if (path === "api/owner") return owner(req);
  if (path === "api/contact" && req.method === "POST") return contact(req);
  if (!["GET", "HEAD"].includes(req.method))
    return new Response(null, { status: 405 });
  if (path === "api/catalog-version")
    return Response.json(await rpc("version"));
  if (path === "robots.txt")
    return new Response(
      isProduction(origin)
        ? `User-agent: *\nAllow: /\nDisallow: /api/owner\nDisallow: /api/contact\nSitemap: ${origin}/sitemap.xml\n`
        : "User-agent: *\nDisallow: /\n",
      { headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  if (/^api\/images\/[a-f0-9-]{36}$/.test(path)) {
    const body = await rpc<string | null>("image", {
      id: path.split("/")[2],
      session: session(req),
    });
    return body
      ? new Response(Buffer.from(body, "base64"), {
          headers: { "content-type": "image/webp" },
        })
      : new Response(null, { status: 404 });
  }
  let page = path,
    props: any = {},
    status = 200,
    title = "Veer Traders",
    description = "";
  if (path === "owner" || path === "sign-in") {
    const digest = session(req);
    const initial = digest ? await rpc("owner", { session: digest }) : null;
    if (path === "owner") {
      if (!initial) {
        page = "missing";
        status = 404;
      } else
        props = {
          initial,
          messages: await rpc("inbox", { session: digest }).catch(() => null),
        };
    } else if (initial)
      return new Response(null, {
        status: 303,
        headers: { location: "/owner" },
      });
  } else if (
    path === "" ||
    path === "contact" ||
    path === "products" ||
    path === "brands" ||
    /^products\/[a-zA-Z0-9-]+$/.test(path) ||
    path === "sitemap.xml"
  ) {
    const { paths, products, groups, brands, version } = publicView(
      await loadStore(),
    );
    if (path === "sitemap.xml" && version < 0)
      return new Response("Catalogue temporarily unavailable", { status: 503 });
    if (path === "sitemap.xml")
      return new Response(
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          paths
            .map((p) => "<url><loc>" + clean(origin + "/" + p) + "</loc></url>")
            .join("") +
          "</urlset>",
        { headers: { "content-type": "application/xml" } },
      );
    if (!paths.includes(path)) {
      page = "missing";
      status = version < 0 ? 503 : 404;
    } else {
      page = "store";
      const meta = storeMetadata(path, { groups, products })!;
      title = meta.title;
      description = meta.description;
      props = {
        version,
        analyticsId:
          isProduction(origin) &&
          origin === shopOrigin &&
          version > 0 &&
          /^G-[A-Z0-9]{10}$/.test(process.env.PUBLIC_GA4_ID || "")
            ? process.env.PUBLIC_GA4_ID
            : undefined,
        shop: {
          path,
          products,
          groups,
          brands,
          offline: version < 0,
          complete: true,
          origin,
          phone: number,
          form: true,
          entries: products.map((p) => ({
            slug: p.slug,
            name: [p.brand, p.name, p.model].filter(Boolean).join(" "),
          })),
        },
      };
    }
  } else {
    status = 404;
    page = "missing";
  }
  const state = { url: u.href, page, props };
  const html = await new Response(
    await renderToReadableStream(<View {...state} />),
  ).text();
  return new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      (origin === shopOrigin &&
      u.pathname === "/" &&
      process.env.PUBLIC_GOOGLE_SITE_VERIFICATION
        ? '<meta name="google-site-verification" content="' +
          clean(process.env.PUBLIC_GOOGLE_SITE_VERIFICATION) +
          '">'
        : "") +
      (isProduction(origin) && page === "store" && props.version > 0
        ? '<meta name="robots" content="index,follow">'
        : '<meta name="robots" content="noindex,nofollow">') +
      '<link rel="icon" href="/veer-traders.png"><title>' +
      clean(title) +
      '</title><meta name="description" content="' +
      clean(description) +
      '"><link rel="canonical" href="' +
      clean(origin + u.pathname) +
      '"><link rel="stylesheet" href="' +
      ASSET_CSS +
      '"><script type="module" src="' +
      ASSET_JS +
      '"></script></head><body><div id="root">' +
      html +
      '</div><script type="application/json" id="data">' +
      JSON.stringify(state).replaceAll("<", "\\u003c") +
      "</script></body></html>",
    { status, headers: { "content-type": "text/html;charset=utf-8" } },
  );
}
export default {
  async fetch(
    req: Request,
    env: {
      SHOP_EVENTS?: { writeDataPoint: (point: { blobs: string[] }) => void };
    },
  ) {
    const address = new URL(req.url);
    if (address.pathname === "/api/metric") {
      const event = address.searchParams.get("event") || "";
      if (
        !isProduction(address.origin) ||
        req.method !== "POST" ||
        req.headers.get("origin") !== address.origin ||
        !["view", "whatsapp", "directions", "phone", "instagram"].includes(
          event,
        )
      )
        return new Response(null, { status: 400 });
      if (!env.SHOP_EVENTS) return new Response(null, { status: 503 });
      env.SHOP_EVENTS.writeDataPoint({ blobs: [event] });
      return new Response(null, {
        status: 204,
        headers: { "Cache-Control": "no-store" },
      });
    }
    let res;
    try {
      res = await serve(req);
    } catch {
      res = Response.json(
        { error: "Shop unavailable. Please try again." },
        { status: 503 },
      );
    }
    const out = new Response(res.body, res);
    // Keep the shop's own aggregate events without an injected browser beacon.
    out.headers.set("Cache-Control", "private,no-store,no-transform");
    const url = new URL(req.url);
    if (
      !isProduction(url.origin) ||
      res.status !== 200 ||
      /^\/(owner|sign-in|api)(\/|$)/.test(url.pathname)
    )
      out.headers.set("X-Robots-Tag", "noindex, nofollow");
    out.headers.set("X-Content-Type-Options", "nosniff");
    out.headers.set("Referrer-Policy", "same-origin");
    out.headers.set(
      "Content-Security-Policy",
      "frame-ancestors 'none';object-src 'none';base-uri 'none'",
    );
    return out;
  },
};
