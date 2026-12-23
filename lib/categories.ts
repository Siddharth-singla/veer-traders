import type { State } from "./owner";
import { groups } from "./shop";

export function baseCategories(state: State) {
  return groups.map((c) => {
    const edit = state.overrides?.find((x) => x.slug === c.slug);
    return edit
      ? {
          ...c,
          ...edit,
          ...(edit.name !== c.name ? { hi: edit.name, pa: edit.name } : {}),
        }
      : { ...c, icon: c.slug };
  });
}
export function allCategories(state: State) {
  return [...baseCategories(state), ...(state.custom || [])];
}
export function links(state: State, slug: string) {
  return {
    brands: state.brands.filter((b) => b.categories.includes(slug)).length,
    models: state.items.filter((p) => p.category === slug).length,
  };
}
export const equivalent = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]/gu, "")
    .replace(/s$/, "");
