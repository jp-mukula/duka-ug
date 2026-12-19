import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import { getDeliveryZones } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/clients";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const zones = await getDeliveryZones(); // cached
  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Checkout</h1>
      <CheckoutForm zones={zones} canSaveOrders={isSupabaseConfigured} />
    </div>
  );
}
