"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { storeMetadata, structuredData } from "@/lib/store-meta";
import { usePref } from "./preferences";

const Navigation = createContext<((url: string) => void) | null>(null);

export function ShopLink(props: ComponentProps<typeof Link>) {
  const navigate = useContext(Navigation);
  const href = props.href;
  return (
    <Link
      {...props}
      onNavigate={
        navigate && typeof href === "string"
          ? (event) => {
              event.preventDefault();
              navigate(href);
            }
          : undefined
      }
    />
  );
}

export function useShopNavigation() {
  const navigate = useContext(Navigation);
  const router = useRouter();
  return navigate ?? router.push;
}

export function ShopNavigation({
  initial,
  origin,
  phone,
  data,
  complete,
  children,
}: {
  initial: string;
  origin: string;
  phone: string;
  data: Parameters<typeof storeMetadata>[1];
  complete: boolean;
  children: (path: string) => ReactNode;
}) {
  const pathname = usePathname().slice(1);
  const path = complete && storeMetadata(pathname, data) ? pathname : initial;
  const router = useRouter();
  const lang = usePref("language");
  const [busy, start] = useTransition();
  const [feedback, show] = useState(0);
  const previous = useRef(path);
  const pushed = useRef(false);
  const metadata = storeMetadata(path, data);
  const title = metadata?.title,
    description = metadata?.description,
    canonical = metadata?.alternates.canonical;
  const schema = structuredData(path, data, origin, phone);
  useLayoutEffect(() => {
    window.dispatchEvent(new Event("veer:ready"));
  }, []);
  const navigate = (href: string) => {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return;
    if (url.href === location.href) {
      window.scrollTo(0, 0);
      document.getElementById("main")?.focus({ preventScroll: true });
      return;
    }
    show((n) => n + 1);
    pushed.current = true;
    start(() => {
      // These public pages share one catalogue snapshot and one Next.js route.
      // Keep full links for direct visits, modified clicks and partial catalogues.
      if (complete && storeMetadata(url.pathname.slice(1), data)) {
        window.history.pushState(null, "", url);
        window.dispatchEvent(new Event("shop:push"));
      } else router.push(href);
    });
  };
  useLayoutEffect(() => {
    if (path === previous.current) return;
    previous.current = path;
    if (pushed.current) window.scrollTo(0, 0);
    pushed.current = false;
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);
  useEffect(() => {
    if (!title || !description || !canonical) return;
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", origin + canonical);
  }, [title, description, canonical, origin]);
  useEffect(() => {
    if (busy || !feedback) return;
    const id = setTimeout(() => show(0), 350);
    return () => clearTimeout(id);
  }, [busy, feedback, path]);
  return (
    <Navigation.Provider value={navigate}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      {(busy || feedback > 0) && (
        <div key={feedback} className="navProgress" aria-hidden="true" />
      )}
      <div
        role="status"
        aria-live="polite"
        className={busy ? "navNotice" : "navAnnouncement"}
      >
        {busy
          ? lang === "hi"
            ? "लोड हो रहा है…"
            : lang === "pa"
              ? "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…"
              : "Loading…"
          : metadata?.title}
      </div>
      {children(path)}
    </Navigation.Provider>
  );
}
