import { origin } from "@/lib/shop";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/owner", "/api/contact"],
    },
    sitemap: origin + "/sitemap.xml",
  };
}
