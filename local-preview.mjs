// Keep old catalogue bookmarks on the same database-backed shop.
import { createServer } from "node:http";
if (process.env.VEER_DB && !process.env.SITE_URL) {
  const server = createServer((req, res) => {
    const path = (req.url || "/").split("?")[0];
    if (
      (req.method !== "GET" && req.method !== "HEAD") ||
      !/^\/(?:brands|contact|products(?:\/[a-z0-9-]+)?)?\/?$/.test(path)
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(307, {
      Location: "http://127.0.0.1:3181" + path,
      "Cache-Control": "no-store",
    });
    res.end();
  });
  server.on("error", () =>
    console.warn("Old preview port unavailable. Use http://127.0.0.1:3181."),
  );
  server.listen(3180, "127.0.0.1");
}
