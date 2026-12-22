import { useContext, createContext, useSyncExternalStore } from "react";
export const Address = createContext("");
const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  window.addEventListener("shop:push", cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener("shop:push", cb);
  };
};
function useAddress() {
  const initial = useContext(Address);
  return new URL(
    useSyncExternalStore(
      subscribe,
      () => location.href,
      () => initial,
    ),
  );
}
export const usePathname = () => useAddress().pathname;
export const useSearchParams = () => useAddress().searchParams;
export const useRouter = () => ({
  push: (href: string) => location.assign(href),
  refresh: () => location.reload(),
});
