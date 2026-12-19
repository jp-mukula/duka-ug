// ─────────────────────────────────────────────────────────────
// READING THE CATALOGUE
//
// Every page gets products and categories through these
// functions, so the rest of the code doesn't care where the
// data comes from.
//
// 'use cache' + cacheTag("catalogue"): the database is asked
// once, and the answer is reused for every visitor (fast, and
// it keeps you far below Supabase's free limits). When the admin
// saves a product, updateTag("catalogue") throws the old copy
// away, so the shop shows the change straight away.
// ─────────────────────────────────────────────────────────────

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient, isSupabaseConfigured } from "./supabase/clients";
import { sampleCategories, sampleDeliveryZones, sampleProducts } from "./sample-data";
import type { Category, DeliveryZone, Product } from "./types";

export const CATALOGUE_TAG = "catalogue";

// One row as it comes out of the database.
export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  emoji: string;
  image_url: string | null;
  description: string;
  in_stock: boolean;
};

export function rowToProduct(r: ProductRow): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    price: r.price,
    oldPrice: r.old_price,
    emoji: r.emoji,
    imageUrl: r.image_url,
    description: r.description,
    inStock: r.in_stock,
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);

  if (!isSupabaseConfigured) return sampleCategories;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("slug, name, emoji")
    .order("sort");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data;
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);

  if (!isSupabaseConfigured) return sampleProducts;

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data as ProductRow[]).map(rowToProduct);
}

// Delivery areas and their fees (Table Editor → delivery_zones).
export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);

  if (!isSupabaseConfigured) return sampleDeliveryZones;

  const { data, error } = await createPublicClient()
    .from("delivery_zones")
    .select("slug, name, fee")
    .order("sort");
  if (error) throw new Error(`Could not load delivery zones: ${error.message}`);
  return data;
}

// The helpers below reuse the cached list above. A small shop has
// a few hundred products at most, so filtering in JavaScript is fine
// and costs no extra database calls.

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug);
}

export async function getProductsInCategory(slug: string) {
  return (await getProducts()).filter((p) => p.category === slug);
}

export async function getDeals() {
  return (await getProducts()).filter((p) => p.oldPrice);
}

export async function searchProducts(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return (await getProducts()).filter(
    (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
  );
}
