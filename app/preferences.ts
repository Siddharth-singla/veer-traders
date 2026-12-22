import { useSyncExternalStore } from "react";
function subscribe(cb: () => void) {
  window.addEventListener("prefs", cb);
  return () => window.removeEventListener("prefs", cb);
}
export function preference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
  window.dispatchEvent(new Event("prefs"));
}
export function usePref(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
}
export function watchDate(cb: () => void) {
  const id = setInterval(cb, 30000);
  return () => clearInterval(id);
}
export function indiaDate() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
