"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function CatalogSync({ version }: { version: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!version) return;
    let busy = false,
      active = true;
    let last = Date.now();
    const check = async (event?: Event) => {
      if (
        document.hidden ||
        busy ||
        (event?.type !== "message" && Date.now() - last < 1500)
      )
        return;
      last = Date.now();
      busy = true;
      try {
        const res = await fetch("/api/catalog-version", { cache: "no-store" });
        const current = res.ok ? await res.json() : null;
        if (Number.isInteger(current) && current > version && active)
          router.refresh();
      } catch {
        /* Retry on focus or next interval. */
      } finally {
        busy = false;
      }
    };
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("veer-catalog")
        : null;
    channel?.addEventListener("message", check);
    const timer = setInterval(
      check,
      version < 0 ? 8000 : location.hostname === "127.0.0.1" ? 4000 : 60000,
    );
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    return () => {
      active = false;
      channel?.close();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, [version, router]);
  return null;
}
