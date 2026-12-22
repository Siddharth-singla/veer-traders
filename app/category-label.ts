import type { Locale } from "./shop-ui";
const names: Record<string, [string, string]> = {
  Cooling: ["कूलिंग", "ਕੂਲਿੰਗ"],
  Kitchen: ["रसोई", "ਰਸੋਈ"],
  Laundry: ["कपड़ों की देखभाल", "ਕੱਪੜਿਆਂ ਦੀ ਦੇਖਭਾਲ"],
  Entertainment: ["मनोरंजन", "ਮਨੋਰੰਜਨ"],
  Heating: ["हीटिंग", "ਹੀਟਿੰਗ"],
  Lighting: ["रोशनी", "ਰੌਸ਼ਨੀ"],
  "Personal care": ["व्यक्तिगत देखभाल", "ਨਿੱਜੀ ਦੇਖਭਾਲ"],
  Electronics: ["इलेक्ट्रॉनिक्स", "ਇਲੈਕਟ੍ਰਾਨਿਕਸ"],
  Other: ["अन्य", "ਹੋਰ"],
  Electrical: ["बिजली के उपकरण", "ਬਿਜਲੀ ਦੇ ਉਪਕਰਨ"],
};
export function sectionLabel(group: string, lang: Locale) {
  return lang === "en" ? group : names[group]?.[lang === "hi" ? 0 : 1] || group;
}
