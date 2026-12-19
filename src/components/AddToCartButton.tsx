"use client";

import { useState } from "react";
import Link from "next/link";
import { addToCart, type CartItem } from "@/lib/cart";

export default function AddToCartButton({
  item,
  disabled,
}: {
  item: CartItem;
  disabled?: boolean;
}) {
  const [added, setAdded] = useState(false);

  if (added) {
    return (
      <div className="flex gap-2">
        <Link
          href="/cart"
          className="flex-1 rounded-md bg-emerald-700 py-3 text-center font-semibold text-white hover:bg-emerald-600"
        >
          ✓ Added. View cart
        </Link>
        <button
          onClick={() => addToCart(item)}
          className="rounded-md border border-gray-300 px-4 font-semibold hover:bg-gray-50"
          aria-label="Add one more"
        >
          +1
        </button>
      </div>
    );
  }

  return (
    <button
      disabled={disabled}
      onClick={() => {
        addToCart(item);
        setAdded(true);
      }}
      className="rounded-md bg-amber-400 py-3 font-bold text-gray-900 hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
    >
      🛒 Add to cart
    </button>
  );
}
