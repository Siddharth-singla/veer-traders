"use client";
import { sectionLabel } from "./category-label";
import { comparisons } from "@/lib/shopping-guide";
import { ShopLink as Link, ShopNavigation } from "./shop-navigation";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  MapPin,
  ListFilter,
  Lightbulb,
  SearchX,
  MessageCircle,
} from "lucide-react";
import {
  Header,
  Footer,
  Hero,
  Enquiry,
  stockQuestion,
  showResults,
  Categories,
  Models,
  Call,
  Directions,
  categoryName,
  categoryTerms,
  productName,
  local,
  match,
  imagePath,
  type Category,
  type Locale,
} from "./shop-ui";
import Appliance from "./appliance";
import Callback from "./callback";
import { usePref, watchDate, indiaDate } from "./preferences";
import labels from "@/lib/labels.json";
import type { Product } from "@/lib/catalog";
type Data = {
  groups: Category[];
  brands: string[];
  products: Product[];
  lang: Locale;
};
type Query = { q: string; query: (v: string) => void };
function replaceShopUrl(url: URL) {
  window.history.replaceState(null, "", url);
  // The Worker router subscribes to shop:push since replaceState emits no popstate.
  window.dispatchEvent(new Event("shop:push"));
}
function useBrand(brands: string[]) {
  const selected = useSearchParams().get("brand") || "";
  const choose = (brand: string) => {
    const url = new URL(window.location.href);
    if (brand) url.searchParams.set("brand", brand);
    else url.searchParams.delete("brand");
    replaceShopUrl(url);
  };
  return [brands.includes(selected) ? selected : "", choose] as const;
}
function BrandChoices({
  brands,
  value,
  onChange,
}: {
  brands: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <form className="chips" method="get">
      {brands.map((b) => (
        <button
          type="submit"
          name="brand"
          value={value === b ? "" : b}
          key={b}
          aria-pressed={value === b}
          onClick={(event) => {
            event.preventDefault();
            onChange(value === b ? "" : b);
          }}
        >
          {value === b && <Check aria-hidden="true" size={16} />}
          {b}
        </button>
      ))}
    </form>
  );
}
function Ask({ lang, subject }: { lang: Locale; subject: string }) {
  return (
    <aside className="ask">
      <div>
        <h2>
          {local(
            lang,
            "Have a model in mind?",
            "कोई मॉडल पसंद है?",
            "ਕੋਈ ਮਾਡਲ ਪਸੰਦ ਹੈ?",
          )}
        </h2>
        <p>
          {local(
            lang,
            "Send the model number or a photo. Ask for today’s price and stock.",
            "मॉडल नंबर या फोटो भेजकर कीमत और स्टॉक पूछें।",
            "ਮਾਡਲ ਨੰਬਰ ਜਾਂ ਫੋਟੋ ਭੇਜ ਕੇ ਕੀਮਤ ਤੇ ਸਟਾਕ ਪੁੱਛੋ।",
          )}
        </p>
      </div>
      <div className="actions">
        <Enquiry lang={lang} subject={subject} />
        <Call lang={lang} />
      </div>
    </aside>
  );
}
function Home({ lang, groups, products, room }: Data & { room?: string }) {
  const [active, set] = useState("");
  return (
    <>
      <Hero room={room} groups={groups} lang={lang} />
      <section className="browse">
        <div className="heading">
          <h2>{local(lang, "Browse by category", "श्रेणियाँ", "ਸ਼੍ਰੇਣੀਆਂ")}</h2>
          <Link prefetch={false} href="/products">
            {local(lang, "View all", "सभी देखें", "ਸਾਰੇ ਵੇਖੋ")}
            <ArrowRight />
          </Link>
        </div>
        <div className="rail" role="group" aria-label="Category groups">
          {["", ...new Set(groups.map((c) => c.group))].map((g) => (
            <button
              key={g}
              aria-pressed={g === active}
              onClick={(e) => {
                set(g);
                e.currentTarget.scrollIntoView({
                  block: "nearest",
                  inline: "nearest",
                });
                if (
                  e.currentTarget.getBoundingClientRect().bottom >
                  window.innerHeight - 135
                )
                  e.currentTarget
                    .closest(".rail")
                    ?.scrollIntoView({ block: "start" });
              }}
            >
              {sectionLabel(g, lang) || local(lang, "All", "सभी", "ਸਾਰੇ")}
            </button>
          ))}
        </div>
        <Categories
          list={groups.filter((c) => !active || c.group === active)}
          lang={lang}
        />
      </section>
      {products.length > 0 && (
        <section>
          <div className="heading">
            <h2>{labels[lang].products}</h2>
            <Link prefetch={false} href="/products">
              All models <ArrowRight />
            </Link>
          </div>
          <Models rows={products.slice(0, 4)} />
        </section>
      )}
      <Ask lang={lang} subject="home appliances" />
    </>
  );
}
function Catalogue({
  groups,
  products,
  brands,
  lang,
  q,
  query,
  directory,
}: Data & Query & { directory: boolean }) {
  const [filter, select] = useState(""),
    [brand, choose] = useBrand(brands),
    [sort, order] = useState("name");
  const t = labels[lang];
  const eligible = groups.filter((c) => !filter || c.group === filter);
  const lookup = new Map(eligible.map((c) => [c.slug, c]));
  const results = products.filter((p) => {
    const c = lookup.get(p.category);
    return (
      !!c &&
      (!brand || p.brand === brand) &&
      match(
        [
          productName(p),
          p.description,
          categoryTerms(c),
          p.specs?.join(" "),
        ].join(" "),
        q,
      )
    );
  });
  const prices = results.filter((p) => p.price).length > 1;
  results.sort((a, b) => {
    if (prices && sort !== "name") {
      if (!a.price || !b.price) return Number(!a.price) - Number(!b.price);
      return (a.price - b.price) * (sort === "low" ? 1 : -1);
    }
    return productName(a).localeCompare(productName(b));
  });
  const matches = eligible.filter(
    (c) =>
      (!brand || c.brands.includes(brand)) &&
      (match([categoryTerms(c), ...c.brands].join(" "), q) ||
        results.some((p) => p.category === c.slug)),
  );
  const available = brands.filter(
    (b) =>
      (!filter || eligible.some((c) => c.brands.includes(b))) &&
      (match(b, q) ||
        matches.some(
          (c) => match(categoryTerms(c), q) && c.brands.includes(b),
        )),
  );
  const chooseBrand = (next: string) => {
    choose(next);
    if (next && !eligible.some((c) => c.brands.includes(next))) select("");
  };
  const reset = () => {
    query("");
    choose("");
    select("");
    order("name");
  };
  const nothing = !matches.length && !results.length;
  return (
    <section className="listing">
      <small>
        <MapPin />
        Morinda, Punjab
      </small>
      <h1>
        {directory
          ? t.brands
          : local(lang, "Find an appliance", "उपकरण खोजें", "ਉਪਕਰਨ ਲੱਭੋ")}
      </h1>
      <p>
        {directory
          ? local(
              lang,
              "Choose a brand to explore categories and ask about specific models.",
              "श्रेणियाँ देखने के लिए ब्रांड चुनें।",
              "ਸ਼੍ਰੇਣੀਆਂ ਵੇਖਣ ਲਈ ਬ੍ਰਾਂਡ ਚੁਣੋ।",
            )
          : local(
              lang,
              "Browse by category or brand. Contact the shop to confirm current models, prices and stock.",
              "श्रेणी या ब्रांड चुनें। कीमत और स्टॉक दुकान से पूछें।",
              "ਸ਼੍ਰੇਣੀ ਜਾਂ ਬ੍ਰਾਂਡ ਚੁਣੋ। ਕੀਮਤ ਅਤੇ ਸਟਾਕ ਦੁਕਾਨ ਤੋਂ ਪੁੱਛੋ।",
            )}
      </p>
      <div className="filters">
        <ListFilter />
        <select
          aria-label="Category group"
          value={filter}
          onChange={(e) => {
            const next = e.target.value;
            select(next);
            if (
              next &&
              brand &&
              !groups.some((c) => c.group === next && c.brands.includes(brand))
            )
              choose("");
          }}
        >
          <option value="">
            {local(lang, "All categories", "सभी श्रेणियाँ", "ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ")}
          </option>
          {[...new Set(groups.map((c) => c.group))].map((g) => (
            <option key={g} value={g}>
              {sectionLabel(g, lang)}
            </option>
          ))}
        </select>
        <select
          aria-label="Brand"
          value={brand}
          onChange={(e) => chooseBrand(e.target.value)}
        >
          <option value="">
            {local(lang, "All brands", "सभी ब्रांड", "ਸਾਰੇ ਬ੍ਰਾਂਡ")}
          </option>
          {brands.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        {prices && (
          <select
            aria-label="Sort models"
            value={prices ? sort : "name"}
            onChange={(e) => order(e.target.value)}
          >
            <option value="name">Name A–Z</option>
            {prices && (
              <>
                <option value="low">Price · low first</option>
                <option value="high">Price · high first</option>
              </>
            )}
          </select>
        )}
        <button
          type="button"
          hidden={!q && !brand && !filter && sort === "name"}
          onClick={reset}
        >
          {t.clearFilter}
        </button>
      </div>
      {directory && (
        <>
          <BrandChoices
            brands={available}
            value={brand}
            onChange={(b) => {
              chooseBrand(b);
              if (b) requestAnimationFrame(showResults);
            }}
          />
          {!available.length && (
            <p>No matching brands. Ask us about a specific make.</p>
          )}
        </>
      )}
      <div id="results" tabIndex={-1} role="status">
        {brand && <strong>{brand} · </strong>}
        {nothing ? (
          t.noProductsFound
        ) : (
          <>
            {matches.length}{" "}
            {local(
              lang,
              matches.length === 1 ? "category" : "categories",
              "श्रेणियाँ",
              "ਸ਼੍ਰੇਣੀਆਂ",
            )}
            {results.length > 0 && " · " + results.length + " models"}
          </>
        )}
      </div>
      {brand && (
        <div className="brandActions">
          <Enquiry
            lang={lang}
            subject={[brand, filter].filter(Boolean).join(" ")}
            brand={brand}
          />
          <button
            type="button"
            onClick={() => {
              choose("");
              document
                .querySelector<HTMLSelectElement>(
                  '.filters select[aria-label="Brand"]',
                )
                ?.focus();
            }}
          >
            {local(lang, "Clear brand", "ब्रांड हटाएँ", "ਬ੍ਰਾਂਡ ਹਟਾਓ")}
          </button>
        </div>
      )}
      {nothing ? (
        <div className="none">
          <SearchX />
          <h2>Try a different name or category</h2>
          <button onClick={reset}>{t.clearFilter}</button>
        </div>
      ) : (
        <>
          <Models rows={results} />
          {!!results.length && <h2 className="subhead">Related categories</h2>}
          <Categories list={matches} lang={lang} brand={brand} />
        </>
      )}
      <Ask
        lang={lang}
        subject={
          [brand, filter, q.trim()].filter(Boolean).join(" ") ||
          "home appliances"
        }
      />
    </section>
  );
}
function Detail({
  lang,
  groups,
  category: c,
  model: p,
  products,
}: {
  lang: Locale;
  groups: Category[];
  category: Category;
  model?: Product;
  products: Product[];
}) {
  const [brand, choose] = useBrand(c.brands);
  const guide = lang === "en" && comparisons.get(c.name.trim().toLowerCase());
  const neighbours = groups.filter(
    (other) => other.slug !== c.slug && other.group === c.group,
  );
  const [photoState, changePhoto] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const today = useSyncExternalStore(watchDate, indiaDate, () => null);
  const subject = p
    ? productName(p)
    : [brand, c.name].filter(Boolean).join(" ");
  const related = products.filter(
    (x) => x.category === c.slug && (!brand || brand === x.brand),
  );
  const image = p?.photo
    ? imagePath(p.photo)
    : !p
      ? (
          {
            refrigerators: process.env.VT_KITCHEN!,
            "washing-machines": process.env.VT_LAUNDRY!,
          } as Record<string, string>
        )[c.slug]
      : null;
  return (
    <>
      <Link
        prefetch={false}
        className="back"
        href={p ? "/products/" + c.slug : "/products"}
      >
        <ArrowLeft />
        {p ? categoryName(c, lang) : labels[lang].products}
      </Link>
      <section className="detail">
        <figure className={p?.photo ? "actual" : ""}>
          {p?.photo && photoState === "loading" && (
            <span role="status" className="photoNotice">
              Loading photo...
            </span>
          )}
          {p?.photo && photoState === "error" && (
            <span role="status" className="photoNotice">
              Photo unavailable
            </span>
          )}
          {image && photoState !== "error" ? (
            <Image
              fill
              preload
              src={image}
              onLoad={() => changePhoto("ready")}
              onError={() => changePhoto("error")}

              alt={p?.photo ? subject : "Illustrative home interior"}
              sizes="(max-width:740px) 90vw,540px"
              unoptimized={!p?.photo || image.startsWith("/api/")}
            />
          ) : (
            <Appliance slug={c.slug} icon={c.icon} />
          )}
        </figure>
        <div>
          <small>{sectionLabel(c.group, lang)} · Morinda</small>
          <h1>{p ? subject : categoryName(c, lang)}</h1>
          {p ? (
            <>
              {p.description && <p>{p.description}</p>}
              {p.price && <h2>₹{p.price.toLocaleString("en-IN")}</h2>}
              <p>
                {p.availability && p.availability + " · "}Checked {p.checked}.
                Confirm stock and price before visiting.
              </p>
              {p.specs?.length ? (
                <>
                  <h2>Specifications</h2>
                  <ul>
                    {p.specs.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </>
              ) : null}
              {p.offer && p.until && today && today <= p.until && (
                <p>
                  {p.offer} · Until {p.until}
                </p>
              )}
            </>
          ) : (
            <>
              <aside className="tip">
                <Lightbulb />
                <p lang="en">{c.tip}</p>
              </aside>
              {c.brands.length > 0 && (
                <>
                  <h2>
                    {local(
                      lang,
                      "Choose a brand to ask about",
                      "ब्रांड चुनें",
                      "ਬ੍ਰਾਂਡ ਚੁਣੋ",
                    )}
                  </h2>
                  <BrandChoices
                    brands={c.brands}
                    value={brand}
                    onChange={choose}
                  />
                </>
              )}
              <div role="status" aria-atomic="true">
                {brand && (
                  <div className="brandPreview">
                    <strong>
                      {local(
                        lang,
                        "WhatsApp message",
                        "WhatsApp संदेश",
                        "WhatsApp ਸੁਨੇਹਾ",
                      )}
                    </strong>
                    <p lang="en">
                      Hello Veer Traders, Morinda. {stockQuestion(subject)}
                    </p>
                  </div>
                )}
                {related.length ? (
                  <p>
                    {related.length} {related.length === 1 ? "model" : "models"}{" "}
                    below
                  </p>
                ) : brand ? (
                  <p>
                    {local(
                      lang,
                      "No models listed yet. Review and send your question in WhatsApp.",
                      "अभी कोई मॉडल सूचीबद्ध नहीं है। WhatsApp में संदेश देखकर भेजें।",
                      "ਅਜੇ ਕੋਈ ਮਾਡਲ ਦਰਜ ਨਹੀਂ ਹੈ। WhatsApp ਵਿੱਚ ਸੁਨੇਹਾ ਵੇਖ ਕੇ ਭੇਜੋ।",
                    )}
                  </p>
                ) : (
                  <p>
                    {local(
                      lang,
                      "No models listed yet. Ask the shop which options are available today.",
                      "मौजूदा मॉडल और कीमत दुकान से पूछें।",
                      "ਮੌਜੂਦਾ ਮਾਡਲ ਤੇ ਕੀਮਤ ਦੁਕਾਨ ਤੋਂ ਪੁੱਛੋ।",
                    )}
                  </p>
                )}
              </div>
            </>
          )}
          <div className="actions">
            <Enquiry
              lang={lang}
              subject={subject}
              brand={p ? undefined : brand}
            />
            <Call lang={lang} />
          </div>
        </div>
      </section>
      {!p && !!related.length && <Models rows={related} />}
      {!p && (
        <section className="shopGuide">
          {guide && (
            <div>
              <h2>{guide[0]}</h2>
              <p>{guide[1]}</p>
            </div>
          )}
          <div>
            <h2>{local(lang, "Explore more", "और देखें", "ਹੋਰ ਵੇਖੋ")}</h2>
            <div className="guideLinks">
              {neighbours.slice(0, 4).map((other) => (
                <Link
                  key={other.slug}
                  prefetch={false}
                  href={"/products/" + other.slug}
                >
                  {categoryName(other, lang)} <ArrowRight />
                </Link>
              ))}
              <Link prefetch={false} href="/contact">
                <MapPin />{" "}
                {local(
                  lang,
                  "Shop hours & directions",
                  "दुकान का समय और रास्ता",
                  "ਦੁਕਾਨ ਦਾ ਸਮਾਂ ਤੇ ਰਸਤਾ",
                )}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
function Contact({ lang, form }: { lang: Locale; form: boolean }) {
  const [question, ask] = useState("");
  return (
    <section className="contact">
      <div>
        <small>
          <MapPin />
          Morinda, Punjab
        </small>
        <h1>
          {labels[lang].contact}
          <br />
          Veer Traders
        </h1>
        <address className="shopAddress">
          Ward No. 7, Kainaur Road, near More Store, Prem Nagar, Morinda, Punjab
          140101
        </address>
        <p className="shopHours">
          {local(
            lang,
            "Monday–Saturday · 9 AM–8 PM",
            "सोमवार–शनिवार · सुबह 9 से रात 8",
            "ਸੋਮਵਾਰ–ਸ਼ਨੀਵਾਰ · ਸਵੇਰੇ 9 ਤੋਂ ਰਾਤ 8",
          )}
          <br />
          {local(
            lang,
            "Sunday · 9 AM–4 PM",
            "रविवार · सुबह 9 से शाम 4",
            "ਐਤਵਾਰ · ਸਵੇਰੇ 9 ਤੋਂ ਸ਼ਾਮ 4",
          )}
        </p>
        <p>
          {local(
            lang,
            "Visiting on a holiday? Call to confirm opening hours.",
            "आने से पहले समय और पता फोन पर पूछें।",
            "ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਸਮਾਂ ਅਤੇ ਪਤਾ ਫੋਨ ਤੇ ਪੁੱਛੋ।",
          )}
        </p>
        <Call lang={lang} full />
        <Directions lang={lang} />
      </div>
      <div className="question">
        <MessageCircle />
        <h2>{local(lang, "Ask the shop", "दुकान से पूछें", "ਦੁਕਾਨ ਤੋਂ ਪੁੱਛੋ")}</h2>
        <label>
          {local(lang, "Your question", "आपका सवाल", "ਤੁਹਾਡਾ ਸਵਾਲ")}
          <textarea
            maxLength={500}
            placeholder="Which washing machines can I compare?"
            value={question}
            onChange={(e) => ask(e.target.value)}
          />
        </label>
        <p>Review your message in WhatsApp before sending.</p>
        <Enquiry lang={lang} subject="home appliances" question={question} />
      </div>
      {form && <Callback />}
      <details className="privacyInfo">
        <summary>How we use your information</summary>
        <p>
          When you request a call, Veer Traders saves your name, phone number,
          message and any optional details in the shop’s Supabase database. The
          shop also receives an email through Gmail. We use these details to
          respond to your enquiry. Removing a dashboard entry does not remove
          the email.
        </p>
        <p>
          WhatsApp opens a draft. You choose whether to send it. Google Maps,
          Instagram and WhatsApp handle visits under their own privacy policies.
        </p>
        <p>
          Our Cloudflare counters record page views and clicks on contact links
          without adding names, search terms, messages or visitor identifiers to
          those counts. Cloudflare serves the site. Your language and theme
          preferences stay in this browser.
        </p>
        <p>
          If you allow analytics cookies on veertradersmorinda.in, Google
          Analytics uses browser identifiers to measure visits and pages viewed.
          You can turn this off at the bottom of the page. We exclude enquiry
          details and search terms from page views.
        </p>
        <p>
          To request a correction or deletion, call{" "}
          <a href="tel:+919888021903">+91 98880 21903</a>.
        </p>
      </details>
    </section>
  );
}
type StoreProps = Omit<Data, "lang"> & {
  offline: boolean;
  room?: string;
  path: string;
  form: boolean;
  entries: { name: string; slug: string }[];
};
export default function Store({
  origin,
  phone,
  complete,
  ...props
}: StoreProps & { origin: string; phone: string; complete: boolean }) {
  return (
    <ShopNavigation
      initial={props.path}
      origin={origin}
      phone={phone}
      data={props}
      complete={complete && !props.offline}
    >
      {(path) => (
        <View key={path} {...props} path={path} room={process.env.VT_KITCHEN} />
      )}
    </ShopNavigation>
  );
}
function View({ path, form, entries, offline, room, ...data }: StoreProps) {
  const pref = usePref("language"),
    lang = pref === "pa" || pref === "hi" ? pref : "en",
    dark = usePref("theme") === "dark";
  const params = useSearchParams(),
    [q, setQuery] = useState((params.get("q") || "").slice(0, 100));
  const query = (value: string) => {
    setQuery(value);
    if (params.has("q")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("q");
      replaceShopUrl(url);
    }
  };
  const slug = path.split("/")[1],
    model = data.products.find((p) => p.slug === slug),
    category = data.groups.find((c) => c.slug === (model?.category || slug));
  return (
    <div className={dark ? "site shop dark" : "site shop"} lang={lang}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header
        {...data}
        lang={lang}
        path={path}
        dark={dark}
        entries={entries}
        q={q}
        change={query}
      />
      <main id="main" tabIndex={-1}>
        {offline && (
          <aside className="tip" role="status">
            Brand and model details are temporarily unavailable. Browse
            categories or call the shop while we reconnect.
          </aside>
        )}
        {!path ? (
          <Home room={room} lang={lang} {...data} />
        ) : category ? (
          <Detail
            key={path}
            lang={lang}
            category={category}
            groups={data.groups}
            model={model}
            products={data.products}
          />
        ) : path === "contact" ? (
          <Contact lang={lang} form={form} />
        ) : (
          <Catalogue
            key={path}
            {...data}
            lang={lang}
            directory={path === "brands"}
            q={q}
            query={query}
          />
        )}
      </main>
      <Footer lang={lang} />
    </div>
  );
}
