import { randomUUID } from "node:crypto";
import { z } from "zod";
import { sections, validIcon, suggest } from "./illustrations";
import { allCategories, links, equivalent } from "./categories";
import type { State } from "./owner";
const input = z.string().trim().min(1).max(100);
const common = {
  version: z.number().int().positive(),
  id: z.uuid().optional(),
};
export const action = z.discriminatedUnion("action", [
  z.strictObject({
    version: common.version,
    action: z.literal("category"),
    slug: input,
    name: z
      .string()
      .trim()
      .min(2)
      .max(50)
      .regex(/^[\p{L}\p{N}][\p{L}\p{M}\p{N} &()+.,/-]*$/u),
    group: z.enum(sections),
    icon: z.string().refine(validIcon),
  }),
  z.strictObject({
    version: common.version,
    action: z.literal("removeCategory"),
    slug: input,
  }),
  z.strictObject({
    action: z.literal("deleteEnquiry"),
    id: z.int().positive(),
  }),
  z.strictObject({ action: z.literal("login"), key: z.string().max(150) }),
  z.strictObject({
    action: z.literal("password"),
    password: z.string().min(15).max(150),
  }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({
    ...common,
    id: z.uuid(),
    action: z.literal("delete"),
    kind: z.enum(["brand", "product"]),
  }),
  z.strictObject({
    ...common,
    action: z.literal("brand"),
    name: input,
    visible: z.boolean(),
    categories: z.array(z.string().max(100)).max(200),
    additions: z
      .array(
        z.strictObject({
          name: z
            .string()
            .trim()
            .min(2)
            .max(50)
            .regex(/^[\p{L}\p{N}][\p{L}\p{M}\p{N} &()+.,/-]*$/u),
          group: z.enum(sections),
          icon: z.string().max(48).refine(validIcon).optional(),
        }),
      )
      .max(20)
      .default([]),
  }),
  z.strictObject({
    ...common,
    action: z.literal("product"),
    brandId: z.uuid(),
    name: input,
    model: z.string().trim().max(80),
    description: z.string().trim().max(1200),
    category: z.string().max(100),
    visible: z.boolean(),
    price: z.number().positive().max(99999999).multipleOf(0.01).optional(),
    confirmed: z.boolean(),
    image: z.string().optional(),
    rights: z.boolean(),
    clear: z.boolean(),
  }),
]);
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
export function change(
  state: State,
  a: Extract<z.infer<typeof action>, { version: number }>,
  picture?: Buffer,
) {
  let imageId: string | undefined;
  if (state.version !== a.version)
    return fail(
      "Another device changed the catalogue. Reload before editing.",
      409,
    );
  const known = allCategories(state);
  if (a.action === "category" || a.action === "removeCategory") {
    const current = known.find((c) => c.slug === a.slug);
    if (!current) return fail("Category not found.", 404);
    const custom = state.custom?.find((c) => c.slug === a.slug);
    if (a.action === "removeCategory") {
      const { brands, models } = links(state, a.slug);
      if (!custom || brands || models)
        return fail("Only unused custom categories can be removed.", 409);
      state.custom = state.custom?.filter((c) => c.slug !== a.slug);
    } else {
      const name = a.name.normalize("NFKC").replace(/\s+/g, " ").trim();
      if (
        known.some(
          (c) => c.slug !== a.slug && equivalent(c.name) === equivalent(name),
        )
      )
        return fail("Category already exists.");
      const next = { name, group: a.group, icon: a.icon, slug: a.slug };
      if (custom) Object.assign(custom, next);
      else
        state.overrides = [
          ...(state.overrides || []).filter((c) => c.slug !== a.slug),
          next,
        ];
    }
    state.version++;
    return { imageId };
  }
  const valid = new Set(known.map((c) => c.slug));
  if (
    (a.action === "brand" && a.categories.some((k) => !valid.has(k))) ||
    (a.action === "product" && !valid.has(a.category))
  )
    return fail("Choose a saved category.");
  const id = a.id || randomUUID();
  const item = state.items.find((p) => p.id === id),
    brand = state.brands.find((b) => b.id === id);
  if (a.id && !(item || brand)) return fail("Record not found.", 404);
  if (a.action === "delete") {
    if (a.kind === "brand" && brand) {
      if (state.items.some((p) => p.brandId === id))
        return fail(
          "Move or remove linked products first. Hiding keeps them.",
          409,
        );
      state.brands = state.brands.filter((b) => b.id !== id);
    } else if (a.kind === "product" && item) {
      state.items = state.items.filter((p) => p.id !== id);
      imageId = id;
    } else return fail("Record not found.", 404);
  } else if (a.action === "brand") {
    if (item) return fail("Invalid brand.");
    if (
      state.brands.some(
        (b) => b.id !== id && b.name.toLowerCase() === a.name.toLowerCase(),
      )
    )
      return fail("That brand already exists.");
    for (const entry of a.additions) {
      const name = entry.name.normalize("NFKC").replace(/\s+/g, " ").trim();
      if (known.some((c) => equivalent(c.name) === equivalent(name)))
        return fail("This category already exists. Select it in the list.");
      if (known.length >= 200) return fail("Category limit reached.");
      const slug =
        "cat-" +
        (name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "item") +
        "-" +
        randomUUID().slice(0, 8);
      const icon = entry.icon || suggest(name).icon;
      if (!icon) return fail("Choose an illustration for " + name + ".");
      const added = { name, group: entry.group, slug, icon };
      (state.custom ??= []).push(added);
      known.push(added);
      a.categories.push(slug);
    }
    const row = {
      id,
      name: a.name,
      visible: a.visible,
      categories: a.categories,
    };
    if (brand) Object.assign(brand, row);
    else state.brands.push(row);
  } else {
    if (brand || !state.brands.some((b) => b.id === a.brandId))
      return fail("Choose an existing brand.");
    if (a.price !== undefined && !a.confirmed)
      return fail("Confirm the price or leave it empty.");
    if (
      state.items.some(
        (p) =>
          p.id !== id &&
          p.brandId === a.brandId &&
          p.name.toLowerCase() === a.name.toLowerCase() &&
          p.model.toLowerCase() === a.model.toLowerCase(),
      )
    )
      return fail("This brand, product and model already exist.");
    const slug =
      item?.slug ||
      (a.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "product") +
        "-" +
        id.slice(0, 10);
    const row = {
      id,
      slug,
      brandId: a.brandId,
      name: a.name,
      category: a.category,
      model: a.model,
      description: a.description,
      visible: a.visible,
      price: a.price,
      checked: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
      photo: picture ? "upload" : a.clear ? undefined : item?.photo,
    };
    if (picture) imageId = id;
    else if (a.clear) imageId = id;
    if (item) Object.assign(item, row);
    else state.items.push(row);
  }
  state.version++;

  return { imageId };
}
