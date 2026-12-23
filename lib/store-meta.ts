import type { Product } from "./catalog";
import type { groups as shopGroups } from "./shop";
type PublicData = { groups: typeof shopGroups; products: Product[] };
export function storeMetadata(path: string, { groups, products }: PublicData) {
  const item = [...groups, ...products].find(
    (c) => "products/" + c.slug === path,
  );
  const title =
    (item && "brand" in item
      ? [item.brand, item.name, item.model].filter(Boolean).join(" ")
      : item?.name) ||
    (
      {
        "": "Home appliances",
        products: "Appliance catalogue",
        brands: "Brand enquiries",
        contact: "Contact & directions",
      } as Record<string, string>
    )[path];
  if (!title) return undefined;
  return {
    title: title + " in Morinda, Punjab | Veer Traders",
    description: item
      ? "tip" in item
        ? item.tip +
          " Ask Veer Traders in Morinda about " +
          item.name.toLowerCase() +
          "."
        : "Enquire about " +
          title +
          " at Veer Traders, Morinda. Confirm the model, current price and stock by phone or WhatsApp."
      : (
          {
            "": "Browse home appliances at Veer Traders in Morinda, Punjab. Ask about refrigerators, air conditioners, fans and washing machines before visiting.",
            products:
              "Find an appliance by category or brand at Veer Traders in Morinda. Compare listed models and ask the shop about current prices.",
            brands:
              "Explore brands by appliance category and ask Veer Traders in Morinda about a particular make or model.",
            contact:
              "Visit Veer Traders on Kainaur Road near More Store in Morinda. Find opening hours, directions and WhatsApp enquiries or call +91 98880 21903.",
          } as Record<string, string>
        )[path],
    alternates: { canonical: "/" + path },
  };
}

export function structuredData(
  path: string,
  { groups, products }: PublicData,
  origin: string,
  number: string,
) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Veer Traders",
    url: origin,
    logo: origin + "/veer-traders.png",
    telephone: "+" + number,
    openingHours: ["Mo-Sa 09:00-20:00", "Su 09:00-16:00"],
    sameAs: ["https://www.instagram.com/veertraders.morinda/"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Ward No. 7, Kainaur Road, near More Store, Prem Nagar",
      postalCode: "140101",
      addressLocality: "Morinda",
      addressRegion: "Punjab",
      addressCountry: "IN",
    },
  };
  const crumbs = [
    { name: "Veer Traders", url: "/" },
    ...(path
      ? [
          {
            name: path.startsWith("products")
              ? "Products"
              : path === "brands"
                ? "Brands"
                : "Contact",
            url: "/" + path.split("/")[0],
          },
        ]
      : []),
  ];
  const slug = path.split("/")[1],
    model = products.find((p) => p.slug === slug);
  const category = groups.find((c) => c.slug === (model?.category || slug));
  if (category)
    crumbs.push({ name: category.name, url: "/products/" + category.slug });
  if (model)
    crumbs.push({
      name: [model.brand, model.name, model.model].filter(Boolean).join(" "),
      url: "/" + path,
    });
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, url }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: origin + url,
    })),
  };

  return path ? breadcrumb : schema;
}
