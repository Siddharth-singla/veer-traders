import { catalogue } from "@/lib/public-data";
export const dynamic = "force-dynamic";
import { origin } from "@/lib/shop";
export default async function sitemap() {
  return (await catalogue()).paths.map((p) => ({
    url: origin + (p ? "/" + p : "/"),
  }));
}
