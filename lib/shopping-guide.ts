// Match the current display name so an owner rename can't keep unrelated copy.
const tips = new Map([
  [
    "sandwich toaster",
    "How many sandwiches do you make at once? Check whether the plates seal the edges or grill the whole slice and whether they lift out for cleaning.",
  ],
  [
    "hand blenders",
    "Tell us whether you blend soups in a deep pot or make small batches of chutney. Ask about shaft length, speed control and a separate chopping bowl.",
  ],
  [
    "motor starter",
    "Share the motor nameplate and the starter details specified by your electrician. Ask for the exact model code before visiting.",
  ],
  [
    "automatic changeover",
    "Which two power sources do you switch between? Bring the changeover specifications from your electrician so you can ask about a matching unit.",
  ],
  [
    "water pump",
    "Is the pump for filling an overhead tank or drawing water from a borewell? Share the water source, lift height and existing pump model.",
  ],
  [
    "wires and cables",
    "Ask your electrician for the cable type, conductor size, number of cores and length. Check whether a quoted price is per metre or per coil.",
  ],
  [
    "electrical accessory",
    "For a replacement switch, socket or plate, share the make, series and module count from the packaging or a photo of the front.",
  ],
  [
    "microwave oven",
    "For reheating, measure your widest dinner plate. If you also want to bake, ask about convection mode and the internal dimensions for your baking dish.",
  ],
  [
    "inverter",
    "List the appliances you want to run together and how long you need backup. If you already have a battery, share its model and voltage.",
  ],
  [
    "battery",
    "Tell us what the battery powers. Share the voltage, capacity and model printed on the old battery, and measure the space for its replacement.",
  ],
  [
    "juicer mixer grinder",
    "Do you mostly juice fruit, grind spices or make chutney? Ask which jars and filters come with the model and check the smallest jar size.",
  ],
  [
    "cook-top",
    "Mention whether you want gas or induction and how many pans you use together. For a built-in cooktop, share the counter cut-out dimensions.",
  ],
  [
    "chimney",
    "Measure your cooktop and the space between the cabinets. Mention whether there is an existing duct outlet and ask how the filters are cleaned.",
  ],
  [
    "egg boiler",
    "How many eggs do you prepare at once? Ask about tray capacity, soft and hard boil settings and how the appliance signals when cooking is done.",
  ],
  [
    "room heater",
    "Share the room dimensions and tell us whether you want warmth near a desk or across the room. Compare noise levels and thermostat controls.",
  ],
]);

export function shoppingTip(name: string) {
  return (
    tips.get(name.trim().toLowerCase()) ??
    "Ask the shop about current models, prices and availability."
  );
}

export const comparisons = new Map([
  [
    "air conditioners",
    [
      "Split or window AC?",
      "For a window AC, measure the opening. For a split AC, note where the outdoor unit could go. Ask for the model number, energy label and a breakdown of any installation charges before comparing quotes.",
    ],
  ],
  [
    "refrigerators",
    [
      "Will the fridge fit your kitchen?",
      "Two fridges with the same capacity can have different widths. Check the narrowest doorway on the way in, then allow room for the fridge door to swing far enough to pull out the vegetable drawer. Ask for the exact dimensions and ventilation clearances.",
    ],
  ],
  [
    "washing machines",
    [
      "Top load or front load?",
      "A shelf above the machine can obstruct a top lid. In a narrow wash area, check the space in front for a door and laundry basket. Note the tap and drain positions and ask if the supplied hoses will reach.",
    ],
  ],
  [
    "televisions",
    [
      "Will the TV fit your stand?",
      "Screen size is measured diagonally. Ask for the full width and the distance between the feet. If you use a soundbar and a set-top box, check the port locations before choosing a wall mount.",
    ],
  ],
]);
