// Prevent accidental partial rollbacks to the legacy routes in Git builds.
const assert=require("node:assert/strict"),fs=require("node:fs");
for(const [file,marker] of Object.entries({
  "app/[[...path]]/page.tsx":"CatalogSync",
  "app/store.tsx":"ShopNavigation",
  "app/owner/panel.tsx":"Add category",
  "app/api/contact/route.ts":'("contact",',
  "app/owner/page.tsx":'"inbox"',
})) assert(fs.readFileSync(file,"utf8").includes(marker),file+" needs review before publishing");
assert(!fs.existsSync("app/page.tsx"),"Legacy home page conflicts with the storefront");
