"use client";
import { useState, useRef, useEffect } from "react";
import { ShopLink as Link, useShopNavigation } from "./shop-navigation";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  Phone,
  MapPin,
  Navigation,
  MessageCircle,
  Search,
  Moon,
  Sun,
  ChevronRight,
  ChevronLeft,
  X,
  Languages,
} from "lucide-react";

import { chat, number, maps } from "@/lib/shop";
import type { Product } from "@/lib/catalog";
import labels from "@/lib/labels.json";
import { preference } from "./preferences";
import Appliance from "./appliance";
export type Category = (typeof import("@/lib/shop").groups)[number] & {
  icon?: string;
};
export type Locale = keyof typeof labels;
export const local = (l: Locale, en: string, hi: string, pa: string) =>
  ({ en, hi, pa })[l];
export const categoryName = (c: Category, l: Locale) =>
  l === "en" ? c.name : c[l];
export const productName = (p: Product) =>
  [p.brand, p.name, p.model].filter(Boolean).join(" ");
export const imagePath = (photo: string) =>
  photo.startsWith("/api/images/") ? photo : "/images/" + photo;
const aliases: Record<string, string> = {
  refrigerators: "fridge fridges freezer",
  "air-conditioners": "ac aircon",
  televisions: "tv tvs",
  "washing-machines": "washer laundry",
  geysers: "water heater",
  fans: "fan",
  irons: "press",
};
export function match(text: string, q: string) {
  const clean = (s: string) =>
    s.toLowerCase().replace(/[-/]/g, " ").replace(/\s+/g, " ").trim();
  const haystack = clean(text);
  return clean(q)
    .split(" ")
    .every((term) => haystack.includes(term));
}
export const categoryTerms = (c: Category) =>
  [c.name, c.hi, c.pa, c.group, c.slug, aliases[c.slug]].join(" ");
export function Logo() {
  return (
    <Link
      prefetch={false}
      href="/"
      className="logo"
      aria-label="Veer Traders home"
    >
      <Image
        src={process.env.VT_MARK || "/veer-traders.png"}
        width={40}
        height={44}
        alt=""
        unoptimized
      />
      <span>Veer Traders</span>
    </Link>
  );
}
export function Call({ lang, full = false }: { lang: Locale; full?: boolean }) {
  return (
    <a
      className="call"
      aria-label={full ? "Call Veer Traders +91 98880 21903" : undefined}
      href={"tel:+" + number}
    >
      <Phone />
      {full ? "+91 98880 21903" : local(lang, "Call", "कॉल करें", "ਕਾਲ ਕਰੋ")}
    </a>
  );
}
export function Directions({ lang }: { lang: Locale }) {
  return (
    <a className="directions" href={maps}>
      <Navigation />
      {local(lang, "Get directions", "रास्ता देखें", "ਰਸਤਾ ਵੇਖੋ")}
    </a>
  );
}
export const stockQuestion = (subject: string) =>
  "Could you confirm current stock and prices for " + subject + "?";
export function Enquiry({
  brand,
  lang,
  subject,
  question,
}: {
  lang: Locale;
  subject: string;
  question?: string;
  brand?: string;
}) {
  return (
    <a
      className="primary"
      href={chat(question?.trim() || stockQuestion(subject))}
    >
      <MessageCircle />
      {brand
        ? local(
            lang,
            `Ask about ${brand} on WhatsApp`,
            `WhatsApp पर ${brand} के बारे में पूछें`,
            `WhatsApp ਤੇ ${brand} ਬਾਰੇ ਪੁੱਛੋ`,
          )
        : local(
            lang,
            "Check stock on WhatsApp",
            "WhatsApp पर स्टॉक पूछें",
            "WhatsApp ਤੇ ਸਟਾਕ ਪੁੱਛੋ",
          )}
    </a>
  );
}
type Option = { label: string; url: string; kind: string };
export function showResults() {
  const results = document.getElementById("results");
  results?.focus({ preventScroll: true });
  results?.scrollIntoView({ block: "start" });
}
function SearchBox({
  lang,
  q,
  change,
  inline,
  options,
}: {
  lang: Locale;
  q: string;
  change: (v: string) => void;
  inline: boolean;
  options: Option[];
}) {
  const [open, toggle] = useState(false),
    [focus, move] = useState(-1);
  const ref = useRef<HTMLInputElement>(null);
  const navigate = useShopNavigation();
  const active = open && options[focus];
  useEffect(() => {
    if (open && focus >= 0)
      document
        .getElementById("suggestion-" + focus)
        ?.scrollIntoView({ block: "nearest" });
  }, [focus, open]);
  const browse = () => {
    toggle(false);
    move(-1);
    if (active) navigate(active.url);
    else if (inline) showResults();
    else navigate("/products?q=" + encodeURIComponent(q.trim()));
  };
  return (
    <form
      role="search"
      action="/products"
      className="lookup"
      onSubmit={(e) => {
        e.preventDefault();
        browse();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          toggle(false);
          move(-1);
        }
      }}
    >
      <input
        ref={ref}
        type="search"
        name="q"
        role="combobox"
        aria-label="Search catalogue"
        aria-expanded={open && options.length > 0}
        aria-autocomplete="list"
        aria-controls="suggestions"
        aria-activedescendant={active ? "suggestion-" + focus : undefined}
        value={q}
        maxLength={100}
        autoComplete="off"
        placeholder={local(
          lang,
          "Search appliances or brands",
          "उत्पाद, ब्रांड या मॉडल खोजें",
          "ਉਤਪਾਦ, ਬ੍ਰਾਂਡ ਜਾਂ ਮਾਡਲ ਖੋਜੋ",
        )}
        onChange={(e) => {
          change(e.target.value);
          toggle(!inline);
          move(-1);
        }}
        onFocus={() => toggle(!inline)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            move(-1);
            e.preventDefault();
          }
          if (
            !inline &&
            ["ArrowDown", "ArrowUp"].includes(e.key) &&
            options.length
          ) {
            e.preventDefault();
            toggle(true);
            move((n) =>
              e.key === "ArrowDown"
                ? (n + 1) % options.length
                : n <= 0
                  ? options.length - 1
                  : n - 1,
            );
          }
        }}
      />
      {q && (
        <button
          className="erase"
          type="button"
          aria-label="Clear search"
          onClick={() => {
            change("");
            move(-1);
            ref.current?.focus();
          }}
        >
          <X />
        </button>
      )}
      <button className="submitSearch" aria-label="Search" type="submit">
        <Search />
      </button>
      <ul
        id="suggestions"
        role="listbox"
        aria-label="Suggestions"
        hidden={!open || !options.length}
      >
        {options.map((o, i) => (
          <li
            key={o.url}
            id={"suggestion-" + i}
            role="option"
            aria-selected={focus === i}
            onMouseDown={(e) => e.preventDefault()}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              toggle(false);
              navigate(o.url);
            }}
          >
            <span>{o.label}</span>
            <small>{o.kind}</small>
          </li>
        ))}
      </ul>
    </form>
  );
}
export function Header({
  path,
  lang,
  dark,
  groups,
  brands,
  entries,
  q,
  change,
}: {
  path: string;
  lang: Locale;
  dark: boolean;
  groups: Category[];
  brands: string[];
  entries: { name: string; slug: string }[];
  q: string;
  change: (v: string) => void;
}) {
  const t = labels[lang];
  const options = [
    ...entries
      .filter((e) => q && match(e.name, q))
      .slice(0, 3)
      .map((e) => ({
        label: e.name,
        url: "/products/" + e.slug,
        kind: t.products,
      })),
    ...groups
      .filter((c) => match(categoryTerms(c), q))
      .slice(0, 5)
      .map((c) => ({
        label: categoryName(c, lang),
        url: "/products/" + c.slug,
        kind: t.products,
      })),
    ...brands
      .filter((b) => q && match(b, q))
      .slice(0, 3)
      .map((b) => ({
        label: b,
        url: "/products?brand=" + encodeURIComponent(b),
        kind: t.brands,
      })),
  ].slice(0, 6);
  return (
    <header className="mast">
      <div className="bar">
        <Logo />
        <SearchBox
          lang={lang}
          options={options}
          q={q}
          change={change}
          inline={path === "products" || path === "brands"}
        />
        <div className="tools">
          <label>
            <Languages />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => preference("language", e.target.value)}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="pa">ਪੰਜਾਬੀ</option>
            </select>
          </label>
          <button
            type="button"
            aria-label="Dark theme"
            aria-pressed={dark}
            onClick={() => preference("theme", dark ? "light" : "dark")}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <Call lang={lang} full />
        </div>
      </div>
      <div className="navline">
        <nav aria-label="Main">
          {(["home", "products", "brands", "contact"] as const).map((k) => {
            const url = k === "home" ? "" : k;
            return (
              <Link
                prefetch={false}
                key={k}
                href={"/" + url}
                aria-current={path.split("/")[0] === url ? "page" : undefined}
              >
                {t[k]}
              </Link>
            );
          })}
          <a className="town" href={maps}>
            <MapPin />
            Morinda, Punjab
          </a>
        </nav>
      </div>
    </header>
  );
}
export function Hero({
  groups,
  lang,
  room,
}: {
  room?: string;
  groups: Category[];
  lang: Locale;
}) {
  const [slide, set] = useState(0);
  const c = groups.find(
    (c) => c.slug === (slide ? "washing-machines" : "refrigerators"),
  )!;
  return (
    <section className="hero">
      <div className="intro">
        <small>
          <MapPin />{" "}
          {local(lang, "Morinda, Punjab", "मोरिंडा, पंजाब", "ਮੋਰਿੰਡਾ, ਪੰਜਾਬ")}
        </small>
        <h1>
          {local(lang, "Appliances for", "आपके घर के", "ਤੁਹਾਡੇ ਘਰ ਲਈ")}
          <br />
          <em>{local(lang, "your home.", "लिए उपकरण।", "ਉਪਕਰਨ।")}</em>
        </h1>
        <p>
          {local(
            lang,
            "Visit Veer Traders on Kainaur Road, near More Store in Morinda. Ask about appliance models, prices and stock before you visit.",
            "मॉडल और कीमत जानने के लिए मोरिंडा की हमारी दुकान से संपर्क करें।",
            "ਮਾਡਲ ਅਤੇ ਕੀਮਤ ਬਾਰੇ ਜਾਣਨ ਲਈ ਸਾਡੀ ਮੋਰਿੰਡਾ ਦੁਕਾਨ ਨਾਲ ਗੱਲ ਕਰੋ।",
          )}
        </p>
        <div className="actions">
          <Enquiry lang={lang} subject="home appliances" />
          <Directions lang={lang} />
        </div>
      </div>
      <figure className="rooms">
        <Image
          key={slide}

          fill
          sizes="(max-width:740px) 100vw, (max-width:1350px) 50vw, 640px"
          src={slide ? process.env.VT_LAUNDRY! : room!}
          alt={
            slide
              ? "Illustrative home laundry room"
              : "A refrigerator in a home kitchen"
          }
          unoptimized
          fetchPriority="high"
        />
        <figcaption>
          <Link
            prefetch={false}
            href={"/products/" + c.slug}
            aria-live="polite"
          >
            {categoryName(c, lang)} <ArrowUpRight />
          </Link>
          <div>
            <button aria-label="Previous room" onClick={() => set(1 - slide)}>
              <ChevronLeft />
            </button>
            <button aria-label="Next room" onClick={() => set(1 - slide)}>
              <ChevronRight />
            </button>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
export function Categories({
  list,
  lang,
  brand,
}: {
  list: Category[];
  lang: Locale;
  brand?: string;
}) {
  return (
    <div className="tiles">
      {list.map((c) => (
        <Link
          key={c.slug}
          href={
            "/products/" +
            c.slug +
            (brand && c.brands.includes(brand)
              ? "?brand=" + encodeURIComponent(brand)
              : "")
          }
          prefetch={false}
          className="categoryCard"
        >
          <Appliance slug={c.slug} icon={c.icon} />
          <span>{categoryName(c, lang)}</span>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}
export function Models({ rows }: { rows: Product[] }) {
  return !rows.length ? null : (
    <div className="models">
      {rows.map((p) => (
        <Link prefetch={false} href={"/products/" + p.slug} key={p.slug}>
          <div className="modelImage">
            {p.photo ? (
              <Image
                src={imagePath(p.photo)}
                unoptimized={p.photo.startsWith("/")}
                fill
                sizes="(max-width:740px) 90vw,300px"
                alt=""
              />
            ) : (
              <Appliance slug={p.category} icon={p.icon} />
            )}
          </div>
          <small>{p.brand}</small>
          <strong>
            {p.name} {p.model}
          </strong>
          <span>
            {p.price ? "₹" + p.price.toLocaleString("en-IN") : "Ask for price"}{" "}
            <ArrowRight />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function Footer({ lang }: { lang: Locale }) {
  return (
    <footer>
      <div>
        <Logo />
        <span>Appliances · Kainaur Road, Morinda, Punjab</span>
        <Call lang={lang} full />
        <Directions lang={lang} />
        <a href="https://www.instagram.com/veertraders.morinda/">
          Instagram <ArrowUpRight />
        </a>
      </div>
    </footer>
  );
}
