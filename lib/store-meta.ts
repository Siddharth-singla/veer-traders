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
        "": "Home appliance shop",
        products: "Home appliances by category",
        brands: "Appliance brands",
        contact: "Shop hours & directions",
      } as Record<string, string>
    )[path];
  if (!title) return undefined;
  return {
    title: path
      ? title + " in Morinda, Punjab | Veer Traders"
      : "Veer Traders | Home Appliance Shop in Morinda, Punjab",
    description: item
      ? "tip" in item
        ? `Ask Veer Traders in Morinda about ${item.name.toLowerCase()}${item.brands.length ? " from " + item.brands.slice(0, 3).join(", ") : ""}. Check models, prices and stock by WhatsApp or phone before visiting Kainaur Road.`
        : "Enquire about " +
          title +
          " at Veer Traders, Morinda. Confirm the model, current price and stock by phone or WhatsApp."
      : (
          {
            "": "Visit Veer Traders on Kainaur Road near More Store, Morinda. Browse refrigerators, air conditioners and washing machines. Call or WhatsApp to check stock.",
            products:
              "Find kitchen appliances, cooling, laundry and electronics by category or brand at Veer Traders in Morinda. Ask the shop about current prices.",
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
    "@type": "ElectronicsStore",
    "@id": origin + "/#shop",
    hasMap:
      "https://www.google.com/maps/search/?api=1&query=Veer+Traders+Morinda&query_place_id=ChIJn6qqqq39DzkRRhw6hhmOf8M",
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
