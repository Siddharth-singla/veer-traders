// Render the actual React panel in an isolated browser document with a mock API.
// No application server, owner session, credentials or shop database are used.
const fs = require("node:fs"),
  ts = require("typescript"),
  { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const read = (f) => fs.readFileSync(f, "utf8");
const compile = (file) =>
  ts.transpileModule(read(file), {
    fileName: "panel.tsx",
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
const panel = compile("app/owner/panel.tsx"),
  inbox = compile("app/owner/inbox.tsx");
const scripts = Object.entries({
  react: "react/cjs/react",
  "react/jsx-runtime": "react/cjs/react-jsx-runtime",
  scheduler: "scheduler/cjs/scheduler",
  "react-dom": "react-dom/cjs/react-dom",
  "react-dom/client": "react-dom/cjs/react-dom-client",
})
  .map(
    ([name, file]) =>
      "modules[" +
      JSON.stringify(name) +
      "]={}; ((exports)=>{" +
      read("node_modules/" + file + ".production.js") +
      "\n})(modules[" +
      JSON.stringify(name) +
      "]);",
  )
  .join("\n");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [360, 1366]) {
      const p = await b.newPage({
        viewport: { width, height: 760 },
        hasTouch: width < 500,
      });
      p.setDefaultTimeout(4000);
      await p.route("**/*", (r) => r.abort());
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.setContent('<div class="site desk"><main></main></div>');
      for (const css of ["base", "globals", "owner/owner"])
        await p.addStyleTag({
          content: read("app/" + css + ".css").replace(/@import[^;]+;/g, ""),
        });
      await p.addScriptTag({
        content: `
 const modules={},require=k=>modules[k],exports={};
 ${scripts}
 modules['lucide-react']=new Proxy({},{get:()=>()=>null});
 modules['next/image']={default:'img'};
 modules['@/lib/shop']={groups:[{slug:'fans',name:'Fans',group:'Cooling'}]};
 const initial={items:[],brands:[{id:'b',name:'Fixture',visible:true,categories:['fans']}],version:1};
 window.fetch=async (_,opts)=>{
 if(!opts.body)return Response.json(initial);
 const x=JSON.parse(opts.body);
 if(x.name==='Fail')return Response.json({error:"Fixture failure"},{status:400});
 if(x.action==='delete') initial.items=[];
 else if(x.action==='product')initial.items=[{...x,id:'p'}];
 else initial.brands=[{...x,id:'b'}];
 return Response.json(initial);
 };
 ${panel}
 require('react-dom/client').createRoot(document.querySelector('main')).render(require('react').createElement(exports.default,{initial}));
 `,
      });
      const click = async (name) => {
        const btn = p.getByRole("button", { name });
        await (width < 500 ? btn.tap() : btn.click());
      };
      const check = async () =>
        assert(
          await p.evaluate(
            () =>
              document.documentElement.scrollWidth <= innerWidth &&
              [...document.querySelectorAll("dialog[open]")].every(
                (d) => d.scrollWidth <= d.clientWidth,
              ),
          ),
        );
      await click(/Brands/);
      await click(/Add brand/);
      await check();
      await click(/Cancel/);
      await click(/Edit Fixture/);
      await p.locator("summary").click();
      assert(await p.locator("input[name=category]").isChecked());
      await p.getByLabel("New category name").fill("Fixture Category");
      await click(/Add category/);
      assert(await p.locator("[name=newCategory]").isChecked());
      await p.locator("[name=newCategory]").uncheck();
      await check();
      await click(/Cancel/);
      await click(/Products/);
      await click(/Add product/);
      await click(/Save product/);
      assert(await p.locator("dialog").isVisible());
      await check();
      await p.getByLabel("Product name").fill("Fail");
      await p.locator("dialog select").first().selectOption("b");
      await p.locator("select[name=category]").selectOption("fans");
      await click(/Save product/);
      await p
        .locator("dialog [role=alert]")
        .filter({ hasText: "Fixture failure" })
        .waitFor();
      await p.getByLabel("Product name").fill("Sample");
      await click(/Save product/);
      await p
        .locator("#owner-status")
        .filter({ hasText: "Product saved" })
        .waitFor();
      await p.getByLabel("Search records").fill("xxxx");
      await click(/Clear filters/);
      await click(/Brands/);
      await click(/Edit Fixture/);
      assert(
        await p.getByRole("button", { name: "Remove brand" }).isDisabled(),
      );
      await click(/Cancel/);
      await click(/Products/);
      await click(/Edit Sample/);
      p.once("dialog", (d) => d.dismiss());
      await click(/Remove product/);
      assert(await p.locator("dialog").isVisible());
      p.once("dialog", (d) => d.accept());
      await click(/Remove product/);
      await p
        .locator("#owner-status")
        .filter({ hasText: "Product removed" })
        .waitFor();
      await check();
      assert.deepEqual(errors, []);

      await p.addScriptTag({
        content: `
        modules['next/navigation']={useRouter:()=>({refresh(){}})};
        window.calls=[];
        window.fetch=async(url,opts)=>{
          calls.push([url,JSON.parse(opts.body)]);
          return calls.length===1?Response.json({}, {status:503}):Response.json({deleted:42});
        };
        ((exports)=>{${inbox}
        const messages=[42,43].map(id=>({id,name:'Fixture',phone:'9000000000',message:'Request '+id,consent_at:'2026-01-01T00:00:00Z'}));
        const mount=document.createElement('div');document.querySelector('main').prepend(mount);
        require('react-dom/client').createRoot(mount).render(require('react').createElement(exports.default,{messages}));
        })({});
      `,
      });
      await p.locator(".inbox summary").click();
      const remove = async (accept) => {
        p.once("dialog", async (d) => {
          assert.match(d.message(), /#42/);
          assert.match(d.message(), /Gmail/);
          await (accept ? d.accept() : d.dismiss());
        });
        await click(/Delete enquiry #42/);
      };
      await remove(false);
      assert.equal(await p.evaluate(() => calls.length), 0);
      await remove(true);
      await p.locator(".inbox [role=alert]").waitFor();
      assert.equal(await p.locator(".inbox section").count(), 2);
      await remove(true);
      await p.getByText("Enquiry #42 deleted.", { exact: false }).waitFor();
      assert.equal(await p.locator(".inbox section").count(), 1);
      assert.match(await p.locator(".inbox section").innerText(), /Request 43/);
      assert.deepEqual(
        await p.evaluate(() => calls),
        Array(2).fill(["/api/owner", { action: "deleteEnquiry", id: 42 }]),
      );
      await check();
      assert.deepEqual(errors, []);
      console.log(
        "Owner controls, inbox cancel, failure and single deletion passed",
        width,
      );
    }
  } finally {
    await b.close();
  }
})();
