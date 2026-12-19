import Link from "next/link";
import type { Product } from "@/lib/types";
import ProductImage from "./ProductImage";
import { formatUGX } from "@/lib/config";

// One product tile in a grid. Used on the home, category and search pages.
export default function ProductCard({ product }: { product: Product }) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col rounded-lg bg-white p-2 shadow-sm transition hover:shadow-md"
    >
      <div className="relative">
        <ProductImage product={product} className="rounded-md text-6xl" />
        {discount > 0 && (
          <span className="absolute right-1 top-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
            -{discount}%
          </span>
        )}
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm text-gray-800 group-hover:text-emerald-700">
        {product.name}
      </h3>
      <p className="mt-1 font-bold text-gray-900">{formatUGX(product.price)}</p>
      {product.oldPrice && (
        <p className="text-xs text-gray-500 line-through">
          {formatUGX(product.oldPrice)}
        </p>
      )}
      {!product.inStock && (
        <p className="mt-1 text-xs font-medium text-red-600">Out of stock</p>
      )}
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
