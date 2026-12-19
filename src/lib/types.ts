// The shapes of the data the shop works with.
// In the database the columns use snake_case (old_price);
// lib/data.ts converts them to these camelCase names.

export type Category = {
  slug: string; // used in the URL, e.g. /category/phones
  name: string;
  emoji: string;
};

export type Product = {
  id: string;
  slug: string; // used in the URL, e.g. /product/kitenge-dress
  name: string;
  category: string; // a Category slug
  price: number; // UGX, whole shillings
  oldPrice?: number | null; // "was" price, shows a discount badge
  emoji: string; // shown when there is no photo
  imageUrl: string | null; // photo in Supabase Storage
  description: string;
  inStock: boolean;
};

export type DeliveryZone = {
  slug: string; // "kampala" | "upcountry" (or any you add)
  name: string;
  fee: number; // UGX
};

export type OrderStatus = "new" | "confirmed" | "out_for_delivery" | "delivered" | "cancelled";
export type PaymentMethod = "momo_on_delivery" | "cash_on_delivery";
