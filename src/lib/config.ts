// ─────────────────────────────────────────────────────────────
// SHOP SETTINGS: change these to make the shop your own.
// ─────────────────────────────────────────────────────────────

export const shop = {
  name: "Duka UG",
  tagline: "Shop online, pay on delivery",

  // The WhatsApp number that receives orders, in international
  // format with no "+" or spaces: 256 + the number without the 0.
  // Example: 0772 123456  →  "256772123456"
  // Set NEXT_PUBLIC_WHATSAPP_NUMBER in a .env.local file
  // (see .env.example) instead of editing this line.
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "256700000000",

  // Delivery fees now live in the database (delivery_zones table).
};

// The shop's public web address, used for Google (sitemap) and link
// previews. On Vercel it's filled in automatically; set
// NEXT_PUBLIC_SITE_URL once you have your own domain.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

// Shows a price as "UGX 45,000". Ugandan shillings have no cents.
export function formatUGX(amount: number) {
  return "UGX " + Math.round(amount).toLocaleString("en-US");
}

// Labels shown to people for the codes stored in the database.
export const orderStatusLabels = {
  new: "Received",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
} as const;

export const paymentLabels = {
  momo_on_delivery: "Mobile Money on delivery",
  cash_on_delivery: "Cash on delivery",
} as const;

// 256772123456 → "0772 123 456"
export function formatPhone(phone: string) {
  const local = phone.startsWith("256") ? "0" + phone.slice(3) : phone;
  return local.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");
}
