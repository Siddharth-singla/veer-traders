export interface CategoryDetail {
  name: string
  images: string[] // Changed from 'image' to 'images' (array)
  priceRange: string
  brands: string[]
  features: string[]
  warranty: string
  inStock: boolean
}

export const categoryDetails: Record<string, CategoryDetail> = {
  Fans: {
    name: "Ceiling Fans",
    images: ["/images/fan.jpeg"], // Updated image
    priceRange: "₹1,500 - ₹8,000",
    brands: ["Havells", "Sujata", "Orient", "Atomberg", "Kuhl","V-guard","Polycab"],
    features: ["High Speed", "Energy Efficient", "Rust Proof", "Silent Operation"],
    warranty: "2-5 Years",
    inStock: true,
  },
  Refrigerator: {
    name: "Refrigerators",
    images: ["/images/fridge.jpeg"],
    priceRange: "₹12,000 - ₹45,000",
    brands: ["LG", "Lloyd", "BPL"],
    features: ["Smart Inverter", "Door Cooling+", "Multi Air Flow", "Stabilizer Free Operation"],
    warranty: "1-10 Years",
    inStock: true,
  },
  Press: {
    name: "Electric Press/Iron",
    images: ["/images/iron.jpeg"],
    priceRange: "₹800 - ₹3,500",
    brands: ["Bajaj", "Orient", "Philips", "Usha"],
    features: ["Non-stick Soleplate", "Temperature Control", "Overheat Protection", "Lightweight"],
    warranty: "1-2 Years",
    inStock: true,
  },
  "LED Lights": {
    name: "LED Bulbs & Lights",
    images: ["/images/bulbs.jpeg"],
    priceRange: "₹100 - ₹2,000",
    brands: ["Havells", "Philips", "Crompton", "Syska"],
    features: ["Energy Efficient", "Long Life", "Cool Daylight", "Eco-Friendly"],
    warranty: "1-2 Years",
    inStock: true,
  },
  LED: {
    name: "Televisions",
    images: ["/images/tv.jpeg"],
    priceRange: "₹15,000 - ₹1,00,000+",
    brands: ["LG", "Samsung", "MI", "BPL", "Toshiba"],
    features: ["Smart TV", "Full HD/4K", "Dolby Audio", "Multiple Connectivity"],
    warranty: "1-3 Years",
    inStock: true,
  },
  "Hair Dryer": {
    name: "Hair Dryers",
    images: ["/images/hairdryer.jpeg"], // Updated image
    priceRange: "₹800 - ₹4,000",
    brands: ["Philips", "Havells", "Nova"],
    features: ["Ionic Care", "Multiple Heat Settings", "Cool Shot", "Compact Design"],
    warranty: "1-2 Years",
    inStock: true,
  },
  "Music System": {
    name: "Speakers & Audio Systems",
    images: ["/images/speaker.jpeg"],
    priceRange: "₹2,000 - ₹20,000",
    brands: ["Clarion", "Zebronics","Gizmore"],
    features: ["Bluetooth Connectivity", "High Bass", "Portable", "Long Battery Life"],
    warranty: "1 Year",
    inStock: true,
  },
  Geyser: {
    name: "Water Geysers",
    images: ["/images/water geyser.jpeg"], // Updated image
    priceRange: "₹3,000 - ₹25,000",
    brands: ["Havells", "Crompton", "V-guard", "Royal","Sunflame","AO smith"],
    features: ["Instant Heating", "Energy Saving", "Safety Features", "Corrosion Resistant"],
    warranty: "2-7 Years",
    inStock: true,
  },
  "Induction Motors": {
    name: "Induction Motors",
    images: ["/images/motor.jpeg"], // Updated image
    priceRange: "₹2,000 - ₹15,000",
    brands: ["Crompton", "Havells", "Kirloskar"],
    features: ["High Efficiency", "Durable Build", "Thermal Overload Protector", "Low Noise"],
    warranty: "1-2 Years",
    inStock: true,
  },
  "Submersible Motor": {
    name: "Submersible Motors",
    images: ["/images/motor.jpeg"], // Updated image
    priceRange: "₹5,000 - ₹30,000",
    brands: ["Vguard", "Crompton", "Kirloskar"],
    features: ["High Efficiency", "Durable Construction", "Suitable for Borewells", "Thermal Overload Protector"],
    warranty: "1-2 Years",
    inStock: true,
  },
  Lighting: {
    name: "Fancy Lights",
    images: ["/images/fancy light.jpeg", "/images/fancylight.jpeg"],
    priceRange: "₹500 - ₹10,000",
    brands: ["Havells", "Philips", "Orient"],
    features: ["Decorative Designs", "Energy Efficient", "Long Lasting", "Various Styles"],
    inStock: true,
  },
  ACs: {
    name: "Air Conditioners",
    images: ["/images/ac.jpeg"],
    priceRange: "₹25,000 - ₹60,000+",
    brands: ["LG", "Daikin", "Lloyd", "IFB", "BPL", "Havells","Panasonic"],
    features: ["Inverter Technology", "Copper Condenser", "Anti-Dust Filter", "Sleep Mode"],
    warranty: "1-10 Years",
    inStock: true,
  },
  "Washing Machine": {
    name: "Washing Machines",
    images: ["/images/washing machine.jpeg"],
    priceRange: "₹10,000 - ₹40,000",
    brands: ["LG", "Godrej","BPL", "LLOYD","IFB"],
    features: ["Front Load/Top Load", "Aqua Energie", "Child Lock", "Digital Display"],
    warranty: "2-10 Years",
    inStock: true,
  },
  Trimmer: {
    name: "Trimmers",
    images: ["/placeholder.svg?height=400&width=400&text=Trimmer"],
    priceRange: "₹800 - ₹3,000",
    brands: ["Philips", "Havells", "Nova"],
    features: ["Cordless Use", "Self-Sharpening Blades", "Multiple Length Settings", "Easy to Clean"],
    warranty: "1-2 Years",
    inStock: true,
  },
}
