"use client";
// "use client" means this component runs in the browser,
// because it needs the cart saved in localStorage.

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartBadge() {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      className="relative shrink-0 rounded-md px-2 py-1 text-2xl hover:bg-emerald-600"
      aria-label={`Cart, ${count} items`}
    >
      🛒
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-amber-400 px-1 text-center text-xs font-bold text-gray-900">
          {count}
        </span>
      )}
    </Link>
  );
}
