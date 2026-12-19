"use client";

import Link from "next/link";
import { useCart, setQty, removeFromCart } from "@/lib/cart";
import { formatUGX } from "@/lib/config";
import ProductImage from "./ProductImage";

export default function CartView() {
  const { items: lines, subtotal, count } = useCart();

  if (lines.length === 0) {
    return (
      <div className="rounded-lg bg-white p-8 text-center shadow-sm">
        <p className="text-5xl">🛒</p>
        <p className="mt-2 text-gray-600">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block rounded-md bg-amber-400 px-5 py-2 font-semibold">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <ul className="space-y-2 md:col-span-2">
        {lines.map((line) => (
          // each line has the product's slug, name, price, picture and qty
          <li key={line.slug} className="flex gap-3 rounded-lg bg-white p-3 shadow-sm">
            <Link href={`/product/${line.slug}`} className="w-20 shrink-0">
              <ProductImage product={line} className="rounded text-4xl" />
            </Link>
            <div className="flex flex-1 flex-col">
              <Link href={`/product/${line.slug}`} className="text-sm hover:underline">
                {line.name}
              </Link>
              <p className="font-bold">{formatUGX(line.price)}</p>
              <div className="mt-auto flex items-center gap-2">
                <button
                  onClick={() => setQty(line.slug, line.qty - 1)}
                  className="size-8 rounded bg-amber-400 font-bold"
                  aria-label="One less"
                >
                  −
                </button>
                <span className="w-6 text-center">{line.qty}</span>
                <button
                  onClick={() => setQty(line.slug, line.qty + 1)}
                  className="size-8 rounded bg-amber-400 font-bold"
                  aria-label="One more"
                >
                  +
                </button>
                <button
                  onClick={() => removeFromCart(line.slug)}
                  className="ml-auto text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-lg bg-white p-4 shadow-sm">
        <p className="flex justify-between">
          <span>Items ({count})</span>
          <span className="font-bold">{formatUGX(subtotal)}</span>
        </p>
        <p className="mt-1 text-sm text-gray-500">Delivery fee is added at checkout.</p>
        <Link
          href="/checkout"
          className="mt-4 block rounded-md bg-emerald-700 py-3 text-center font-bold text-white hover:bg-emerald-600"
        >
          Checkout ({formatUGX(subtotal)})
        </Link>
      </aside>
    </div>
  );
}
