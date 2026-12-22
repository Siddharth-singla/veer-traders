import { publicView } from "./public-view";
import { cloud, loadStore } from "./remote";
import { cache } from "react";
import { configured, database, read } from "./owner";
import { groups } from "./shop";
import { products, paths } from "./catalog";
export const catalogue = cache(async () => {
  if (!configured())
    return {
      version: 0,
      products,
      paths,
      groups,
      brands: [
        ...new Set([
          ...groups.flatMap((c) => c.brands),
          ...products.map((p) => p.brand),
        ]),
      ].sort(),
    };
  return publicView(cloud() ? await loadStore() : database(read));
});
