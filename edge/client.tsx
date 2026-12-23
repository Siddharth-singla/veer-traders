import { hydrateRoot } from "react-dom/client";
import { View } from "./view";
import "../app/globals.css";
import "../app/owner/owner.css";
const state = JSON.parse(document.getElementById("data")!.textContent!);
hydrateRoot(document.getElementById("root")!, <View {...state} />);
if (
  state.page === "store" &&
  document.querySelector('meta[name="robots"]')?.getAttribute("content") ===
    "index,follow" &&
  navigator.doNotTrack !== "1" &&
  !("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
) {
  const record = (event: string) => {
    void fetch("/api/metric?event=" + event, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
    }).catch(() => {});
  };
  let previous = "";
  function view() {
    if (location.pathname !== previous) {
      previous = location.pathname;
      record("view");
    }
  }
  view();
  window.addEventListener("popstate", view);
  window.addEventListener("shop:push", view);
  document.addEventListener("click", (event) => {
    const link =
      event.target instanceof Element ? event.target.closest("a") : null;
    if (!link) return;
    if (link.hostname === "wa.me") record("whatsapp");
    else if (link.protocol === "tel:") record("phone");
    else if (
      link.hostname === "www.google.com" &&
      link.pathname.startsWith("/maps/")
    )
      record("directions");
    else if (link.hostname === "www.instagram.com") record("instagram");
  });
}
