import { build } from "esbuild";
import { builtinModules as builtins } from "node:module";
import fs from "node:fs";
import path from "node:path";
const out = "dist-edge";
fs.mkdirSync(out + "/static", { recursive: true });
for (const file of ["veer-traders.png", "kitchen-640.webp", "laundry-640.webp"])
  fs.copyFileSync("public/" + file, out + "/static/" + file);
const image = (name) =>
  JSON.stringify(
    "data:image/webp;base64," +
      fs.readFileSync("public/" + name + "-640.webp").toString("base64"),
  );
const common = {
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2022",
  format: "esm",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.VT_MARK": '"/veer-traders.png"',
    "process.env.VT_KITCHEN": image("kitchen"),
    "process.env.VT_LAUNDRY": image("laundry"),
  },
  alias: Object.fromEntries(
    ["navigation", "link", "image"].map((x) => [
      "next/" + x,
      path.resolve("edge/" + x + ".tsx"),
    ]),
  ),
};
const client = await build({
  ...common,
  define: {
    ...common.define,
    "process.env.SITE_URL": '""',
    "process.env.VEER_DB": "undefined",
  },
  entryPoints: ["edge/client.tsx"],
  outdir: out + "/static",
  entryNames: "[name]-[hash]",
  metafile: true,
});
const files = Object.keys(client.metafile.outputs);
if (
  Object.keys(client.metafile.inputs).some((x) =>
    /lib\/(remote|vault|password)|api\/|nodemailer/.test(x),
  )
)
  throw Error("Server dependency in client");
await build({
  ...common,
  platform: "browser",
  external: ["node:*", "cloudflare:*"],
  plugins: [
    {
      name: "node",
      setup(ctx) {
        ctx.onResolve({ filter: /^[a-z_]+(\/[a-z]+)?$/ }, (args) =>
          builtins.includes(args.path)
            ? { path: "node:" + args.path, external: true }
            : undefined,
        );
      },
    },
  ],
  entryPoints: ["edge/worker.tsx"],
  outfile: out + "/worker.js",
  define: {
    ...common.define,
    ASSET_JS: JSON.stringify(
      "/" + path.basename(files.find((x) => x.endsWith(".js"))),
    ),
    ASSET_CSS: JSON.stringify(
      "/" + path.basename(files.find((x) => x.endsWith(".css"))),
    ),
  },
});
console.log(files);
