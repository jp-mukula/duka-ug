"use server";
// ─────────────────────────────────────────────────────────────
// PLACING AN ORDER
//
// The browser sends only what the customer wants (slugs and
// quantities) plus their delivery details. The database function
// place_order() (supabase/002_orders.sql) looks up the real prices,
// checks everything, and saves the order. Nothing the browser
// says about prices is trusted.
// ─────────────────────────────────────────────────────────────

import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/clients";
import type { PaymentMethod } from "@/lib/types";

export type PlaceOrderInput = {
  name: string;
  phone: string;
  zone: string;
  address: string;
  payment: PaymentMethod;
  items: { slug: string; qty: number }[];
};

export type PlaceOrderResult =
  | { ok: true; code: string; token: string }
  | { ok: false; error: string };

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Online orders are not set up yet. Please order on WhatsApp." };
  }

  const { data, error } = await createPublicClient().rpc("place_order", {
    p_name: String(input.name ?? ""),
    p_phone: String(input.phone ?? ""),
    p_zone: String(input.zone ?? ""),
    p_address: String(input.address ?? ""),
    p_payment: String(input.payment ?? ""),
    // Send only slug + qty, whatever else the browser included.
    p_items: (Array.isArray(input.items) ? input.items : []).map((i) => ({
      slug: String(i.slug),
      qty: Number(i.qty),
    })),
  });

  if (error) {
    // P0001 = a message we wrote ourselves in place_order(), safe to show.
    if (error.code === "P0001") return { ok: false, error: error.message };
    console.error("place_order failed:", error);
    return { ok: false, error: "Sorry, we couldn't save your order. Please try again or order on WhatsApp." };
  }

  const row = Array.isArray(data) ? data[0] : data;
  return { ok: true, code: row.code, token: row.access_token };
}
