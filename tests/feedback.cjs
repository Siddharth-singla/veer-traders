// Execute the real handler in a restricted test context. No network or SMTP clients.
const ts = require("typescript"),
  fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const code = ts.transpileModule(
  fs.readFileSync("app/api/contact/route.ts", "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  },
).outputText;
const env = {},
  calls = [],
  moduleExports = {};
let storageOK = true,
  mailOK = true;
const mail = {
  createTransport() {
    return {
      sendMail: async (m) => {
        calls.push(m);
        if (!mailOK) throw Error("simulated");
        return { accepted: [m.to.address] };
      },
    };
  },
};
const context = {
  process: { env },
  exports: moduleExports,
  require: (n) => {
    if (n === "@/lib/site-hosts")
      return { trustedSite: (origin) => origin === env.SITE_URL };
    if (n === "@/lib/callback")
      return { contactEnabled: () => env.CONTACT_ENABLED === "yes" };
    if (n === "@/lib/remote")
      return {
        rpc: async (op, args) => {
          assert.equal(op, "contact");
          calls.push(args);
          if (!storageOK) throw Error();
          return true;
        },
      };
    if (n === "@/lib/staff-mail")
      return { staffTransport: () => mail.createTransport() };
    if (n === "zod") return require(n);
    throw Error(n);
  },
  console: { warn: () => {} },
  Buffer,
  Response,
  AbortSignal,
  fetch: async (url, opts) => {
    assert.equal(new URL(url).hostname, "fixture.supabase.co");
    calls.push(JSON.parse(opts.body));
    return { ok: storageOK };
  },
};
vm.runInNewContext(code, context);
const config = {};
vm.runInNewContext(
  ts.transpileModule(fs.readFileSync("lib/callback.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports: config, process: { env } },
);
assert.equal(config.contactEnabled(), false);
Object.assign(env, {
  VEER_STORAGE: "supabase",
  SITE_URL: "https://veer-traders-morinda.netlify.app",
});
assert.equal(config.contactEnabled(), true);
env.CONTACT_ENABLED = "no";
assert.equal(config.contactEnabled(), false);
const origin = "https://fixture.invalid";
async function submit(fields = {}, site = origin) {
  return moduleExports.POST(
    new Request(origin + "/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: site },
      body: JSON.stringify({
        name: "Sample",
        message: "Dry run only",
        phone: "9000000000",
        consent: "on",
        ...fields,
      }),
    }),
  );
}
(async () => {
  assert.equal((await submit()).status, 503);
  Object.assign(env, {
    SITE_URL: origin,
    SUPABASE_URL: "https://fixture.supabase.co",
    VEER_SERVER_KEY: "mock",
    VEER_PUBLISHABLE_KEY: "mock",
    CONTACT_ENABLED: "yes",
    STAFF_NOTIFY: "yes",
    SMTP_HOST: "mock.invalid",
    SMTP_USER: "mock",
    SMTP_PASS: "mock",
    FROM_EMAIL: "mock@example.invalid",
    TO_EMAILS: "staff@example.invalid",
  });
  assert.equal((await submit({}, "https://other.invalid")).status, 403);
  assert.equal((await submit({ consent: "" })).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await submit({ email: "bad" })).status, 400);
  storageOK = false;
  assert.equal((await submit()).status, 503);
  assert.equal(calls.length, 1);
  storageOK = true;
  assert.equal(
    (await submit({ email: "test@example.invalid", city: "Sample" })).status,
    200,
  );
  assert.equal(calls[1].city, "Sample");
  assert.equal(calls[2].to.address, env.TO_EMAILS);
  for (const part of [
    "Dry run only",
    "9000000000",
    "test@example.invalid",
    "City: Sample",
    "Name: Sample",
  ])
    assert(calls[2].text.includes(part));
  assert(!calls[2].html);
  assert(!calls[2].cc && !calls[2].bcc);
  mailOK = false;
  const failed = await submit();
  assert.equal(failed.status, 200);
  assert.deepEqual(await failed.json(), { success: true, notified: false });
  assert.equal(calls.length, 5);
  mailOK = true;
  assert.equal((await (await submit()).json()).notified, true);
  env.TO_EMAILS = "one@example.invalid,two@example.invalid";
  assert.equal((await (await submit()).json()).notified, false);
  assert.equal(calls.length, 8);
  console.log(
    "Mock checks passed. Stored callback success does not prove email delivery. No messages sent.",
  );
})();
