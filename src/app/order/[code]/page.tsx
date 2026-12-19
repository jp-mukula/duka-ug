import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/clients";
import { formatUGX, orderStatusLabels, paymentLabels } from "@/lib/config";
import type { OrderStatus, PaymentMethod } from "@/lib/types";
import ShareOrderOnWhatsApp from "@/components/ShareOrderOnWhatsApp";

// ─────────────────────────────────────────────────────────────
// ORDER TRACKING PAGE   /order/DK-7F3K9Q?t=<secret>
//
// The secret "t" in the link means only the customer (and whoever
// they share the link with) can see the order. It always shows
// the latest status, so it is not cached.
// ─────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

type OrderView = {
  code: string;
  status: OrderStatus;
  paid: boolean;
  customer_name: string;
  payment_method: PaymentMethod;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  items: { name: string; unit_price: number; qty: number }[];
};

const STEPS: OrderStatus[] = ["new", "confirmed", "out_for_delivery", "delivered"];

export default function OrderPage(props: PageProps<"/order/[code]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-white" />}>
      <OrderDetails params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function OrderDetails({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const token = typeof query.t === "string" ? query.t : "";
  const isNew = query.new === "1";

  // A token must look like a UUID, otherwise don't even ask the database.
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(token)) notFound();

  const { data, error } = await createPublicClient().rpc("get_order", {
    p_code: code,
    p_token: token,
  });
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const order = data as OrderView;

  const stepIndex = STEPS.indexOf(order.status);
  const placedOn = new Date(order.created_at).toLocaleString("en-GB", {
    timeZone: "Africa/Kampala",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {isNew && (
        <div className="rounded-lg bg-emerald-50 p-4 text-emerald-900">
          <p className="text-lg font-bold">✅ Thank you, {order.customer_name}! Your order is placed.</p>
          <p className="text-sm">
            We will call you soon to confirm. <strong>Save this page</strong> (bookmark it) to follow your order.
          </p>
        </div>
      )}

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-bold">Order {order.code}</h1>
          <p className="text-sm text-gray-500">{placedOn}</p>
        </div>

        {order.status === "cancelled" ? (
          <p className="mt-3 rounded bg-red-50 p-2 font-semibold text-red-700">This order was cancelled.</p>
        ) : (
          <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-xs sm:text-sm">
            {STEPS.map((step, i) => (
              <li key={step}>
                <div className={`h-2 rounded-full ${i <= stepIndex ? "bg-emerald-600" : "bg-gray-200"}`} />
                <span className={i <= stepIndex ? "font-semibold text-emerald-800" : "text-gray-500"}>
                  {orderStatusLabels[step]}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="space-y-2 rounded-lg bg-white p-4 text-sm shadow-sm">
        {order.items.map((item, i) => (
          <p key={i} className="flex justify-between gap-2">
            <span>{item.qty} × {item.name}</span>
            <span className="shrink-0">{formatUGX(item.qty * item.unit_price)}</span>
          </p>
        ))}
        <hr />
        <p className="flex justify-between"><span>Delivery</span><span>{formatUGX(order.delivery_fee)}</span></p>
        <p className="flex justify-between text-base font-bold"><span>Total</span><span>{formatUGX(order.total)}</span></p>
        <p className="text-gray-600">
          Payment: {paymentLabels[order.payment_method]}
          {order.paid ? " · ✅ Paid" : " · pay when it arrives"}
        </p>
      </div>

      <ShareOrderOnWhatsApp code={order.code} total={order.total} />

      <Link href="/" className="block text-center text-emerald-700 underline">
        Continue shopping
      </Link>
    </div>
  );
}
