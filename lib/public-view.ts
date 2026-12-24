import { baseCategories } from "./categories";
import { groups } from "./shop";
import { shoppingTip } from "./shopping-guide";
import type { Product } from "./catalog";
export function publicView(state: import("./owner").State | null) {
  if (!state)
    return {
      version: -1,
      products: [] as Product[],
      paths: [
        "",
        "products",
        "brands",
        "contact",
        ...groups.map((c) => "products/" + c.slug),
      ],
      groups: groups.map((c) => ({ ...c, brands: [] })),
      brands: [] as string[],
    };
  const active = state.brands.filter((b) => b.visible);
  const names = new Map(active.map((b) => [b.id, b.name]));
  const rows: Product[] = state.items.flatMap(
    ({ brandId, visible, id, ...p }) => {
      const brand = names.get(brandId);
      return visible && brand
        ? [
            {
              ...p,
              icon:
                state.overrides?.find((c) => c.slug === p.category)?.icon ||
                state.custom?.find((c) => c.slug === p.category)?.icon,
              brand,
              verified: true,
              photo:
                p.photo === "upload"
                  ? "/api/images/" + id + "?v=" + state.version
                  : p.photo,
            },
          ]
        : [];
    },
  );
  const categories = [
    ...baseCategories(state),
    ...(state.custom || [])
      .filter(
        (c) =>
          active.some((b) => b.categories.includes(c.slug)) ||
          rows.some((p) => p.category === c.slug),
      )
      .map((c) => ({
        ...c,
        hi: c.name,
        pa: c.name,
        tip: shoppingTip(c.name),
        brands: [] as string[],
      })),
  ].map((c) => ({
    ...c,
    brands: active
      .filter(
        (b) =>
          b.categories.includes(c.slug) ||
          rows.some((p) => p.brand === b.name && p.category === c.slug),
      )
      .map((b) => b.name)
      .sort(),
  }));
  return {
    version: state.version,
    groups: categories,
    brands: [...names.values()].sort(),
    products: rows,
    paths: [
      "",
      "products",
      "brands",
      "contact",
      ...[...categories, ...rows].map((p) => "products/" + p.slug),
    ],
  };
}
