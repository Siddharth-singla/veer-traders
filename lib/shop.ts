import categories from "../categories.json";

export const groups = Object.entries(categories).map(([slug, c]) => ({
  ...c,
  slug,
}));
export const number = "919888021903";
export const maps =
  "https://www.google.com/maps/dir/?api=1&destination=Veer+Traders+Morinda&destination_place_id=ChIJn6qqqq39DzkRRhw6hhmOf8M";
export const origin =
  process.env.SITE_URL ||
  (process.env.VEER_DB ? "http://127.0.0.1:3181" : "http://localhost:3180");
export const live = !!process.env.SITE_URL && origin.startsWith("https://");
export const chat = (topic: string) =>
  "https://wa.me/" +
  number +
  "?text=" +
  encodeURIComponent("Hello Veer Traders, Morinda. " + topic);
