import fs from "node:fs";
import { z } from "zod";
const [op, path] = process.argv.slice(2);
if (op && !["import", "export"].includes(op))
  throw Error("Use import or export and a JSON path");
const categories = JSON.parse(fs.readFileSync("categories.json"));
const text = z.string().trim().min(1).max(140);
const schema = z
  .array(
    z.strictObject({
      slug: text.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      category: z.enum(Object.keys(categories)),
      brand: text,
      name: text,
      verified: z.boolean(),
      checked: z.iso.date(),
      price: z.number().positive().optional(),
      availability: z.enum(["In stock", "Out of stock"]).optional(),
      specs: z.array(text).max(25).optional(),
      photo: text.regex(/^[a-z0-9-]+\.webp$/).optional(),
      offer: text.optional(),
      until: z.iso.date().optional(),
    }),
  )
  .max(2000);
const rows = schema.parse(
  JSON.parse(
    fs
      .readFileSync(op === "import" ? path : "products.json", "utf8")
      .replace(/^\uFEFF/, ""),
  ),
);
const ids = new Set(Object.keys(categories));
for (const p of rows) {
  if (
    ids.has(p.slug) ||
    p.checked > new Date().toISOString().slice(0, 10) ||
    (p.offer && !p.until) ||
    (p.photo && !fs.existsSync("public/images/" + p.photo))
  )
    throw Error("Check ID, dates or image for " + p.slug);
  ids.add(p.slug);
}
if (op === "export")
  fs.writeFileSync(path, JSON.stringify(rows, null, 2), { flag: "wx" });
if (op === "import") {
  fs.copyFileSync("products.json", "products-" + Date.now() + ".bak");
  fs.writeFileSync("products.json", JSON.stringify(rows, null, 2));
}
console.log(rows.length, "rows checked");
