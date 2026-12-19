"use client";
// ─────────────────────────────────────────────────────────────
// CHECKOUT
//
// With Supabase connected: the order is SAVED in the database
// (Server Action placeOrder), then the customer goes to their
// order-tracking page.
//
// Without Supabase (sample mode): the order is sent to the shop's
// WhatsApp as a ready-made message, like in Milestone (a).
// ─────────────────────────────────────────────────────────────

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearCart, useCart } from "@/lib/cart";
import { formatUGX, paymentLabels, shop } from "@/lib/config";
import type { DeliveryZone, PaymentMethod } from "@/lib/types";
import { placeOrder } from "@/app/checkout/actions";

export default function CheckoutForm({
  zones,
  canSaveOrders,
}: {
  zones: DeliveryZone[];
  canSaveOrders: boolean;
}) {
  const router = useRouter();
  const { items: lines, subtotal } = useCart();
  const [zoneSlug, setZoneSlug] = useState(zones[0]?.slug ?? "");
  const [error, setError] = useState("");
  const [sentOnWhatsApp, setSentOnWhatsApp] = useState(false);
  const [placed, setPlaced] = useState(false); // saved, now opening the order page
  const [pending, startTransition] = useTransition();

  const zone = zones.find((z) => z.slug === zoneSlug);
  const deliveryFee = zone?.fee ?? 0;
  const total = subtotal + deliveryFee;

  if (sentOnWhatsApp) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow-sm">
        <p className="text-5xl">✅</p>
        <p className="mt-2 font-semibold">Thank you! Your order was sent on WhatsApp.</p>
        <p className="text-gray-600">We will call you to confirm delivery.</p>
        <Link href="/" className="mt-4 inline-block rounded-md bg-amber-400 px-5 py-2 font-semibold">
          Continue shopping
        </Link>
      </div>
    );
  }

  if (placed) {
    return (
      <p className="rounded-lg bg-white p-6 text-center shadow-sm">✅ Order placed! Opening your order…</p>
    );
  }

  if (lines.length === 0) {
    return (
      <p className="rounded-lg bg-white p-6 shadow-sm">
        Your cart is empty. <Link href="/" className="text-emerald-700 underline">Go shopping</Link>
      </p>
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const details = {
      name: String(form.get("name")),
      phone: String(form.get("phone")),
      zone: zoneSlug,
      address: String(form.get("address")),
      payment: String(form.get("payment")) as PaymentMethod,
    };

    if (!canSaveOrders) {
      sendOnWhatsApp(details);
      return;
    }

    startTransition(async () => {
      const result = await placeOrder({
        ...details,
        items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPlaced(true);
      clearCart();
      router.push(`/order/${result.code}?t=${result.token}&new=1`);
    });
  }

  function sendOnWhatsApp(d: { name: string; phone: string; address: string; payment: PaymentMethod }) {
    const message = [
      `*New order for ${shop.name}*`,
      "",
      ...lines.map((l) => `• ${l.qty} × ${l.name} = ${formatUGX(l.qty * l.price)}`),
      "",
      `Subtotal: ${formatUGX(subtotal)}`,
      `Delivery (${zone?.name}): ${formatUGX(deliveryFee)}`,
      `*Total: ${formatUGX(total)}*`,
      "",
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `Address: ${d.address}`,
      `Payment: ${paymentLabels[d.payment]}`,
    ].join("\n");
    window.open(`https://wa.me/${shop.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank");
    clearCart();
    setSentOnWhatsApp(true);
  }

  const input = "w-full rounded-md border border-gray-300 px-3 py-2";

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
      <div className="space-y-3 rounded-lg bg-white p-4 shadow-sm md:col-span-2">
        <h2 className="font-bold">Delivery details</h2>
        <label className="block text-sm">
          Full name
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={input} />
        </label>
        <label className="block text-sm">
          Phone number (we call you before delivery)
          <input
            name="phone"
            required
            type="tel"
            autoComplete="tel"
            placeholder="07XX XXX XXX"
            pattern="^\s*(\+?256|0)\s*7[\d\s]{8,11}$"
            title="A Ugandan mobile number, like 0772123456"
            className={input}
          />
        </label>
        <fieldset className="text-sm">
          <legend>Delivery area</legend>
          <div className="mt-1 flex gap-2">
            {zones.map((z) => (
              <label
                key={z.slug}
                className={`flex-1 cursor-pointer rounded-md border p-2 ${zoneSlug === z.slug ? "border-emerald-600 bg-emerald-50" : "border-gray-300"}`}
              >
                <input
                  type="radio"
                  name="zone"
                  value={z.slug}
                  checked={zoneSlug === z.slug}
                  onChange={() => setZoneSlug(z.slug)}
                  className="mr-1"
                />
                {z.name}
                <span className="block text-gray-500">{formatUGX(z.fee)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm">
          Address or landmark
          <textarea
            name="address"
            required
            minLength={3}
            maxLength={300}
            rows={2}
            placeholder="e.g. Ntinda, near Capital Shoppers, blue gate"
            className={input}
          />
        </label>
        <label className="block text-sm">
          How will you pay?
          <select name="payment" className={input} defaultValue="momo_on_delivery">
            {Object.entries(paymentLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <aside className="h-fit space-y-2 rounded-lg bg-white p-4 text-sm shadow-sm">
        <h2 className="font-bold">Order summary</h2>
        {lines.map((l) => (
          <p key={l.slug} className="flex justify-between gap-2">
            <span>{l.qty} × {l.name}</span>
            <span className="shrink-0">{formatUGX(l.qty * l.price)}</span>
          </p>
        ))}
        <hr />
        <p className="flex justify-between"><span>Delivery</span><span>{formatUGX(deliveryFee)}</span></p>
        <p className="flex justify-between text-base font-bold"><span>Total</span><span>{formatUGX(total)}</span></p>
        {error && <p className="rounded bg-red-50 p-2 text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="mt-2 w-full rounded-md bg-emerald-700 py-3 font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "Placing order…" : canSaveOrders ? "Place order" : "Place order via WhatsApp"}
        </button>
        <p className="text-center text-xs text-gray-500">You pay when your order arrives.</p>
      </aside>
    </form>
  );
}
