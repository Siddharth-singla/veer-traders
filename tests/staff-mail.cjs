const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const code = ts.transpileModule(fs.readFileSync("lib/staff-mail.ts", "utf8"), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
}).outputText;
const env = { SMTP_HOST: "smtp.gmail.com" };
let socket;
const api = {};
vm.runInNewContext(code, {
  exports: api,
  process: { env },
  setTimeout,
  clearTimeout,
  require(id) {
    if (id === "nodemailer") return { createTransport: (opts) => opts };
    assert.equal(id, "node:tls");
    return {
      connect(opts) {
        assert.equal(opts.host, "smtp.gmail.com");
        assert.equal(opts.servername, opts.host);
        assert.equal(opts.port, 465);
        assert.equal(opts.rejectUnauthorized, true);
        socket = new EventEmitter();
        return socket;
      },
    };
  },
});
assert.equal(api.staffTransport().getSocket, undefined);
env.EDGE_WORKER = "1";
for (const success of [true, false]) {
  let count = 0;
  api.staffTransport().getSocket({}, (err, opts) => {
    count++;
    if (success) {
      assert.equal(err, null);
      assert.equal(opts.connection, socket);
      assert.equal(opts.secured, true);
    } else {
      assert(err);
      assert.equal(opts, undefined);
    }
  });
  assert.equal(count, 0);
  if (success) socket.emit("secureConnect");
  else {
    socket.emit("error", new Error("simulated"));
    socket.emit("secureConnect");
  }
  assert.equal(count, 1);
}
env.SMTP_HOST = "fixture.invalid";
assert.throws(() => api.staffTransport(), /Unexpected Worker mail endpoint/);
console.log("Offline staff SMTP socket tests passed");
