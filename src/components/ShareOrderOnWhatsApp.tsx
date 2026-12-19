"use client";

import { formatUGX, shop } from "@/lib/config";

// Lets the customer message the shop about their order. The message
// includes this page's link, so the shop can open the order at once.
export default function ShareOrderOnWhatsApp({ code, total }: { code: string; total: number }) {
  function open() {
    const link = window.location.href.replace(/([?&])new=1&?/, "$1").replace(/[?&]$/, "");
    const text = `Hello ${shop.name}, I just placed order ${code} (${formatUGX(total)}). ${link}`;
    window.open(`https://wa.me/${shop.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
  }

  return (
    <button
      onClick={open}
      className="w-full rounded-md border border-emerald-600 py-3 font-semibold text-emerald-700 hover:bg-emerald-50"
    >
      💬 Message the shop on WhatsApp about this order
    </button>
  );
}
