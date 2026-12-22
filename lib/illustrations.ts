import { groups } from "./shop";

// First match wins. Specific uses precede terms like "motor" and "light".
const rules: [string, string, string, RegExp][] = [
  ["toast", "Sandwich press", "Kitchen", /sandwich|toast|panini|waffle/],
  [
    "blender",
    "Hand blender",
    "Kitchen",
    /hand blend|stick blend|immersion|whisk/,
  ],
  ["starter", "Motor starter", "Electrical", /starter/],
  [
    "changeover",
    "Changeover switch",
    "Electrical",
    /change.?over|transfer switch|circuit breaker|mcb/,
  ],
  ["pump", "Water pump", "Electrical", /pump|submersible/],
  ["induction", "Induction motor", "Electrical", /induction motor/],
  ["cable", "Cable coil", "Electrical", /cable|wire[s ]|^wire$/],
  [
    "socket",
    "Socket and plug",
    "Electrical",
    /electrical accessor|socket|switch|plug|extension board/,
  ],
  ["oven", "Microwave oven", "Kitchen", /microwave|oven|otg/],
  ["inverter", "Inverter", "Electronics", /inverter|\bups\b|stabili[sz]er/],
  ["battery", "Battery", "Electrical", /batter(y|ies)/],
  [
    "mixer",
    "Mixer grinder",
    "Kitchen",
    /juicer|mixer|grinder|blender|food processor/,
  ],
  ["cooktop", "Cooktop", "Kitchen", /cook.?top|hob|stove|induction/],
  ["hood", "Chimney", "Kitchen", /chimney|range hood|extractor/],
  ["egg", "Egg boiler", "Kitchen", /egg/],
  ["heater", "Room heater", "Heating", /room heater|blower|radiator|convector/],
  ["kettle", "Electric kettle", "Kitchen", /kettle/],
  ["pot", "Lidded cooker", "Kitchen", /cooker|cookware|saucepan/],
  [
    "headphones",
    "Headphones",
    "Entertainment",
    /headphone|headset|earphone|earbud/,
  ],
  ["phone", "Phone", "Electronics", /mobile|smartphone|tablet/],
  ["laptop", "Laptop", "Electronics", /computer|laptop|notebook/],
  ["router", "Wi-Fi router", "Electronics", /router|wi.?fi|modem/],
  [
    "speakers",
    "Speakers",
    "Entertainment",
    /speaker|audio|sound.?bar|home theat|music system/,
  ],
  ["televisions", "Television", "Entertainment", /television|\btvs?\b|monitor/],
  ["geysers", "Geyser", "Heating", /geyser|water heater/],
  ["hair-dryers", "Hair dryer", "Personal care", /hair/],
  [
    "washing-machines",
    "Washing machine",
    "Laundry",
    /washing|washer|laundry|tumble dryer/,
  ],
  ["irons", "Iron", "Laundry", /iron|garment steamer/],
  ["trimmers", "Trimmer", "Personal care", /trimmer|shaver|clipper/],
  ["air-conditioners", "Air conditioner", "Cooling", /air.?condition|\bacs?\b/],
  ["fans", "Fan", "Cooling", /fan|air cooler/],
  ["refrigerators", "Refrigerator", "Kitchen", /fridge|refrigerat|freezer/],
  [
    "decorative-lights",
    "Decorative lights",
    "Lighting",
    /decorative|fairy|festoon|chandelier/,
  ],
  ["led-lights", "Bulb", "Lighting", /bulb|light|lamp/],
  ["motors", "Motor", "Electrical", /motor/],
];
export const sections = [
  ...new Set([...groups.map((c) => c.group), "Electronics", "Other"]),
];
export const choices = rules.map(([id, label, group]) => ({
  id,
  label,
  group,
}));
export const validIcon = (key: string) => choices.some((c) => c.id === key);
export function suggest(name: string) {
  const text = name.toLowerCase().replace(/[-_]+/g, " ").trim();
  const match = rules.find((r) => r[3].test(text));
  return { icon: match?.[0] || "", group: match?.[2] || "" };
}
