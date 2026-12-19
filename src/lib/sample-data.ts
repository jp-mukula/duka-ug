// ─────────────────────────────────────────────────────────────
// SAMPLE DATA
//
// Used only when Supabase is not connected yet (no keys in
// .env.local), so the shop still works while you set things up.
// The same products are loaded into the database by
// supabase/seed.sql.
// ─────────────────────────────────────────────────────────────

import type { Category, DeliveryZone, Product } from "./types";

export const sampleDeliveryZones: DeliveryZone[] = [
  { slug: "kampala", name: "Kampala, Wakiso, Entebbe", fee: 5000 },
  { slug: "upcountry", name: "Upcountry", fee: 15000 },
];

export const sampleCategories: Category[] = [
  { slug: "phones", name: "Phones & Tablets", emoji: "📱" },
  { slug: "electronics", name: "Electronics", emoji: "📺" },
  { slug: "fashion", name: "Fashion", emoji: "👗" },
  { slug: "home", name: "Home & Kitchen", emoji: "🍳" },
  { slug: "groceries", name: "Groceries", emoji: "🛒" },
  { slug: "beauty", name: "Health & Beauty", emoji: "💄" },
];

export const sampleProducts: Product[] = [
  {
    id: "smartphone-6-5-inch-128gb",
    slug: "smartphone-6-5-inch-128gb",
    imageUrl: null,
    name: "Smartphone 6.5\" 128GB, Dual SIM",
    category: "phones",
    price: 520000,
    oldPrice: 610000,
    emoji: "📱",
    description:
      "Big 6.5-inch screen, 128GB storage, dual SIM for MTN and Airtel, 5000mAh battery that lasts a full day.",
    inStock: true,
  },
  {
    id: "feature-phone-dual-sim",
    slug: "feature-phone-dual-sim",
    imageUrl: null,
    name: "Feature Phone, Dual SIM with Torch",
    category: "phones",
    price: 65000,
    emoji: "☎️",
    description:
      "Simple, tough phone with a long-lasting battery, FM radio and a bright torch. Ideal for upcountry.",
    inStock: true,
  },
  {
    id: "power-bank-20000mah",
    slug: "power-bank-20000mah",
    imageUrl: null,
    name: "Power Bank 20,000mAh",
    category: "phones",
    price: 85000,
    oldPrice: 110000,
    emoji: "🔋",
    description:
      "Charge your phone up to 5 times. Two USB ports. Perfect for load-shedding days.",
    inStock: true,
  },
  {
    id: "smart-tv-32-inch",
    slug: "smart-tv-32-inch",
    imageUrl: null,
    name: "32\" Smart TV with Free-to-Air Decoder",
    category: "electronics",
    price: 690000,
    oldPrice: 799000,
    emoji: "📺",
    description:
      "HD smart TV with built-in free-to-air decoder, YouTube and Netflix apps, and 2 HDMI ports.",
    inStock: true,
  },
  {
    id: "solar-home-kit",
    slug: "solar-home-kit",
    imageUrl: null,
    name: "Solar Home Kit (Panel, Battery, 4 Bulbs)",
    category: "electronics",
    price: 450000,
    emoji: "☀️",
    description:
      "40W panel, battery, four LED bulbs and phone charging. Light your home without UMEME bills.",
    inStock: true,
  },
  {
    id: "bluetooth-speaker",
    slug: "bluetooth-speaker",
    imageUrl: null,
    name: "Portable Bluetooth Speaker",
    category: "electronics",
    price: 95000,
    emoji: "🔊",
    description: "Loud, clear sound with deep bass. 10-hour battery and FM radio.",
    inStock: false,
  },
  {
    id: "kitenge-dress",
    slug: "kitenge-dress",
    imageUrl: null,
    name: "Ladies' Kitenge Dress",
    category: "fashion",
    price: 75000,
    oldPrice: 90000,
    emoji: "👗",
    description:
      "Handmade in Kampala from bright African print fabric. Sizes S to XXL.",
    inStock: true,
  },
  {
    id: "mens-leather-shoes",
    slug: "mens-leather-shoes",
    imageUrl: null,
    name: "Men's Leather Shoes",
    category: "fashion",
    price: 120000,
    emoji: "👞",
    description: "Genuine leather office shoes, comfortable sole. Sizes 39 to 46.",
    inStock: true,
  },
  {
    id: "gas-cooker-2-burner",
    slug: "gas-cooker-2-burner",
    imageUrl: null,
    name: "2-Burner Gas Cooker",
    category: "home",
    price: 180000,
    emoji: "🔥",
    description: "Stainless steel table-top gas cooker. Saves money compared to charcoal.",
    inStock: true,
  },
  {
    id: "non-stick-saucepan-set",
    slug: "non-stick-saucepan-set",
    imageUrl: null,
    name: "Non-Stick Saucepan Set (5 pieces)",
    category: "home",
    price: 135000,
    oldPrice: 160000,
    emoji: "🍳",
    description: "Five saucepans with glass lids. Easy to clean, works on gas and electric.",
    inStock: true,
  },
  {
    id: "rice-super-25kg",
    slug: "rice-super-25kg",
    imageUrl: null,
    name: "Super Rice 25kg",
    category: "groceries",
    price: 125000,
    emoji: "🍚",
    description: "Premium long-grain rice, bag of 25kg.",
    inStock: true,
  },
  {
    id: "cooking-oil-5l",
    slug: "cooking-oil-5l",
    imageUrl: null,
    name: "Cooking Oil 5 Litres",
    category: "groceries",
    price: 38000,
    emoji: "🫙",
    description: "Pure vegetable cooking oil, cholesterol free.",
    inStock: true,
  },
  {
    id: "shea-butter-body-lotion",
    slug: "shea-butter-body-lotion",
    imageUrl: null,
    name: "Shea Butter Body Lotion 400ml",
    category: "beauty",
    price: 22000,
    emoji: "🧴",
    description: "Made with natural shea butter from northern Uganda. Keeps skin soft all day.",
    inStock: true,
  },
  {
    id: "hair-food-and-oil-set",
    slug: "hair-food-and-oil-set",
    imageUrl: null,
    name: "Hair Food & Oil Set",
    category: "beauty",
    price: 30000,
    oldPrice: 36000,
    emoji: "💆",
    description: "Nourishing hair food and growth oil for natural and relaxed hair.",
    inStock: true,
  },
];
