export function contactEnabled() {
  return process.env.CONTACT_ENABLED === "yes" || (process.env.CONTACT_ENABLED !== "no" && !!process.env.NETLIFY && process.env.SITE_URL === "https://veer-traders-morinda.netlify.app");
}
