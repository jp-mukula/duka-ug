// ─────────────────────────────────────────────────────────────
// SUPABASE CONNECTION
//
// Supabase is our free online database + login system + photo
// storage. These two values come from your Supabase project
// (Project Settings → API). Both are safe to show in the browser:
// the database security rules in supabase/schema.sql decide what
// each visitor may read or change.
// ─────────────────────────────────────────────────────────────

import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// false until you put the keys in .env.local
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

// A client with no logged-in user, for reading the public catalogue.
// It reads no cookies, so its results can be cached and shared by
// every visitor.
export function createPublicClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const PRODUCT_IMAGES_BUCKET = "product-images";
