export const workerOrigin =
  "https://veer-traders-morinda.veer-traders.workers.dev";
export const shopOrigin = "https://veertradersmorinda.in";
export const wwwOrigin = "https://www.veertradersmorinda.in";
export function productionWorker() {
  return (
    process.env.EDGE_WORKER === "1" &&
    [workerOrigin, shopOrigin].includes(process.env.SITE_URL || "")
  );
}
export function trustedSite(origin: string) {
  return productionWorker()
    ? origin === workerOrigin || origin === shopOrigin
    : origin === process.env.SITE_URL;
}
export function mainSite() {
  return process.env.PRIMARY_DOMAIN === "veertradersmorinda.in"
    ? shopOrigin
    : workerOrigin;
}
export function shopRedirect(u: URL, method: string) {
  if (!productionWorker()) return null;
  const read = method === "GET" || method === "HEAD";
  const safePath = u.pathname.replace(/\/+$/, "") || "/";
  const path =
    safePath === "/products/cat-induction-motor-8f1fbeac"
      ? "/products/motors"
      : safePath;
  if (!read) return null;
  if (
    u.host === "www.veertradersmorinda.in" ||
    (u.host === "veertradersmorinda.in" && u.protocol === "http:")
  )
    return shopOrigin + path + u.search;
  if (
    u.origin === workerOrigin &&
    mainSite() === shopOrigin &&
    process.env.REDIRECT_LEGACY === "yes" &&
    !u.pathname.startsWith("/api/")
  )
    return shopOrigin + path + u.search;
  if (trustedSite(u.origin) && path !== u.pathname)
    return u.origin + path + u.search;
  return null;
}
