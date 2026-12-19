import Link from "next/link";
import { getCategories, getDeals, getDeliveryZones, getProducts } from "@/lib/data";
import { ProductGrid } from "@/components/ProductCard";
import { shop, formatUGX } from "@/lib/config";

// The home page: banner, categories, deals, then all products.
export default async function Home() {
  // These come from the database (or the sample data), cached.
  const [categories, deals, products, zones] = await Promise.all([
    getCategories(),
    getDeals(),
    getProducts(),
    getDeliveryZones(),
  ]);
  const cheapestDelivery = Math.min(...zones.map((z) => z.fee));

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="rounded-lg bg-gradient-to-r from-emerald-700 to-emerald-500 p-6 text-white">
        <p className="text-sm uppercase tracking-wide text-amber-200">Pay on delivery · Mobile Money accepted</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{shop.tagline}</h1>
        <p className="mt-2 max-w-md text-emerald-50">
          Order now, pay with cash or Mobile Money when your parcel arrives. Delivery
          from {formatUGX(cheapestDelivery)}.
        </p>
      </section>

      {/* Categories */}
      <section>
        <h2 className="mb-2 text-lg font-bold">Shop by category</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="flex flex-col items-center rounded-lg bg-white p-3 text-center text-xs shadow-sm hover:shadow-md sm:text-sm"
            >
              <span className="text-3xl" aria-hidden>
                {c.emoji}
              </span>
              <span className="mt-1">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Deals */}
      <section>
        <h2 className="mb-2 rounded-t-lg bg-amber-400 px-3 py-2 text-lg font-bold text-gray-900">
          🔥 Top deals
        </h2>
        <ProductGrid products={deals} />
      </section>

      {/* Everything */}
      <section>
        <h2 className="mb-2 text-lg font-bold">All products</h2>
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
