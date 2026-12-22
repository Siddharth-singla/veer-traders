// Local Next server fault injection. No external access, database or credentials.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
if (require.main !== module) {
  const real = global.fetch;
  global.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input.url || String(input);
    if (!url.startsWith("https://fixture.supabase.co/"))
      return real(input, init);
    return new Promise((_, reject) => {
      const signal = init?.signal || input.signal;
      if (!signal || signal.aborted) reject(Error("Fixture unavailable"));
      else
        signal.addEventListener(
          "abort",
          () => reject(Error("Fixture timeout")),
          { once: true },
        );
    });
  };
} else {
  (async () => {
    const server = spawn(
      process.execPath,
      [
        "--require",
        __filename,
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        "3196",
      ],
      {
        env: {
          ...process.env,
          SITE_URL: "",
          VEER_DB: "",
          VEER_STORAGE: "supabase",
          SUPABASE_URL: "https://fixture.supabase.co",
          VEER_PUBLISHABLE_KEY: "test",
          VEER_SERVER_KEY: "0".repeat(64),
        },
        stdio: "inherit",
      },
    );
    const read = (path) =>
      fetch("http://127.0.0.1:3196" + path, {
        signal: AbortSignal.timeout(12000),
      });
    try {
      for (let i = 0; i < 60; i++) {
        if (server.exitCode !== null) throw Error("Test server exited");
        if (
          await read("/veer-traders.png").then(
            (r) => r.ok,
            () => false,
          )
        )
          break;
        await new Promise((r) => setTimeout(r, 150));
      }
      await Promise.all(
        [
          "/",
          "/products",
          "/brands",
          "/contact",
          "/products/air-conditioners",
          "/api/catalog-version",
          "/owner",
          "/api/owner",
        ].map(async (path) => {
          const start = Date.now(),
            res = await read(path);
          assert.equal(
            res.status,
            path === "/owner" ? 404 : path === "/api/owner" ? 401 : 200,
          );
          if (path === "/api/catalog-version")
            assert.equal(await res.json(), null);
          else if (res.ok) {
            const html = await res.text();
            assert.match(html, /temporarily unavailable/);
            assert.match(html, /tel:\+919888021903/);
            assert.doesNotMatch(html, /\bBPL\b/);
          }
          console.log(path, res.status, Date.now() - start);
        }),
      );
    } finally {
      server.kill();
    }
  })();
}
