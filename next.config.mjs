import { readFileSync } from "node:fs";
const config = {
  experimental: { inlineCss: true },
  // Public artwork only. The homepage can paint before external assets arrive.
  env: {
    VT_KITCHEN:
      "data:image/webp;base64," +
      readFileSync("public/kitchen-640.webp").toString("base64"),
    VT_LAUNDRY:
      "data:image/webp;base64," +
      readFileSync("public/laundry-640.webp").toString("base64"),
    VT_MARK:
      "data:image/png;base64," +
      readFileSync("public/veer-traders.png").toString("base64"),
  },
  poweredByHeader: false,
  images: {
    localPatterns: [
      { pathname: "/images/**" },
      { pathname: "/kitchen.webp" },
      { pathname: "/veer-traders.png" },
      { pathname: "/laundry.webp" },
    ],
  },
  outputFileTracingExcludes: { "/*": ["./legacy/**/*"] },
  async headers() {
    return [
      ...["/", "/products/:path*", "/brands", "/contact"].map((source) => ({
        source,
        missing: [{ type: "header", key: "rsc" }],
        headers: [
          {
            key: "Netlify-CDN-Cache-Control",
            value: "public, durable, max-age=30, stale-while-revalidate=30",
          },
        ],
      })),
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Content-Security-Policy":
            "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};

export default config;
