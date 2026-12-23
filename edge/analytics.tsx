import { useEffect, useState } from "react";
import "./analytics.css";

const key = "veer.analytics.v1";
type Choice = "allow" | "decline" | "ask";
function readChoice(): Choice {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "allow" || saved === "decline") return saved;
  } catch {
    /* Storage is optional. */
  }
  return "ask";
}

function start(id: string) {
  const w = window as Window & { dataLayer?: unknown[] };
  const queue = (w.dataLayer ??= []);
  function tag(..._args: unknown[]) {
    // The Google tag consumes the arguments object, not a rest array.
    queue.push(arguments);
  }
  const cleanUrl = () => location.origin + location.pathname;
  tag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  // The stream can initialize its own destination before the config command.
  // Suppress its automatic hit before js so it never reads the query string.
  tag("set", {
    send_page_view: false,
    page_location: cleanUrl(),
    page_referrer: "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  tag("js", new Date());
  tag("config", id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: cleanUrl(),
    page_referrer: "",
    cookie_domain: "none",
    cookie_flags: "SameSite=Lax;Secure",
  });
  let last = "";
  function view() {
    const url = cleanUrl();
    if (
      url === last ||
      !/^\/(?:products(?:\/[\w-]+)?|contact|brands)?$/.test(location.pathname)
    )
      return;
    tag("event", "page_view", {
      send_to: id,
      page_location: url,
      page_referrer: last,
      page_title:
        location.pathname === "/"
          ? "Home"
          : location.pathname.slice(1).replaceAll("-", " "),
    });
    last = url;
  }
  view();
  window.addEventListener("popstate", view);
  window.addEventListener("shop:push", view);
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
  return () => {
    window.removeEventListener("popstate", view);
    window.removeEventListener("shop:push", view);
    script.remove();
  };
}

export default function AnalyticsChoice({ id }: { id: string }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [editing, edit] = useState(false);
  useEffect(() => {
    if (
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
    )
      return;
    setChoice(readChoice());
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === null) setChoice(readChoice());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (choice !== "allow") return;
    const flag = "ga-disable-" + id;
    Reflect.set(window, flag, false);
    const stop = start(id);
    return () => {
      Reflect.set(window, flag, true);
      stop();
      for (const name of ["_ga", "_ga_" + id.slice(2)])
        document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax";
    };
  }, [choice, id]);
  if (!choice) return null;
  const choose = (value: Choice) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* This visit only. */
    }
    setChoice(value);
    edit(false);
  };
  if (!editing && choice !== "ask")
    return (
      <div className="gaPref">
        <button onClick={() => edit(true)}>
          Analytics cookies · {choice === "allow" ? "On" : "Off"}
        </button>
      </div>
    );
  return (
    <aside className="gaChoice" aria-label="Optional analytics cookies">
      <p>
        May we use Google Analytics cookies to see which pages people visit? You
        can change this in the footer.
      </p>
      <div>
        <button onClick={() => choose("decline")}>Decline</button>
        <button onClick={() => choose("allow")}>Allow</button>
      </div>
    </aside>
  );
}
