import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory, getDeliveryZones, getProduct, getProducts } from "@/lib/data";
import ProductImage from "@/components/ProductImage";
import { formatUGX, shop } from "@/lib/config";
import AddToCartButton from "@/components/AddToCartButton";

// The folder name [slug] makes this ONE file serve every product:
// /product/kitenge-dress, /product/smart-tv-32-inch, and so on.

// Tell Next.js every product page ahead of time, so they are built
// as fast static pages when you deploy.
// Products added later by the admin still work: they are rendered
// the first time someone visits them.
export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/product/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProduct(slug);
  return product
    ? { title: product.name, description: product.description }
    : { title: "Product not found" };
}

// The page itself shows a grey placeholder at once, then fills in the
// product. <Suspense> is what lets Next.js 16 make that instant.
export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-white" />}>
      <ProductDetails params={props.params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [category, zones] = await Promise.all([
    getCategory(product.category),
    getDeliveryZones(),
  ]);

  // A link that opens WhatsApp with a ready-made message.
  const whatsappText = `Hello ${shop.name}, I would like to order: ${product.name} (${formatUGX(product.price)}).`;
  const whatsappLink = `https://wa.me/${shop.whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="space-y-3">
      <nav className="text-sm text-gray-500">
        <Link href="/" className="hover:underline">Home</Link>
        {category && (
          <>
            {" › "}
            <Link href={`/category/${category.slug}`} className="hover:underline">
              {category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-4 rounded-lg bg-white p-4 shadow-sm md:grid-cols-2">
        <ProductImage product={product} className="rounded-lg text-9xl" priority />

        <div className="flex flex-col gap-3">
          <h1 className="text-xl font-bold sm:text-2xl">{product.name}</h1>
          <div>
            <p className="text-2xl font-extrabold">{formatUGX(product.price)}</p>
            {product.oldPrice && (
              <p className="text-sm text-gray-500">
                <span className="line-through">{formatUGX(product.oldPrice)}</span>{" "}
                <span className="font-semibold text-amber-700">
                  Save {formatUGX(product.oldPrice - product.price)}
                </span>
              </p>
            )}
          </div>
          <p className="text-gray-700">{product.description}</p>
          <p className={product.inStock ? "text-emerald-700" : "text-red-600"}>
            {product.inStock ? "✓ In stock" : "✗ Out of stock"}
          </p>

          <AddToCartButton
            item={{
              slug: product.slug,
              name: product.name,
              price: product.price,
              emoji: product.emoji,
              imageUrl: product.imageUrl,
            }}
            disabled={!product.inStock}
          />

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-emerald-600 py-3 text-center font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            💬 Order on WhatsApp
          </a>

          <ul className="mt-2 space-y-1 text-sm text-gray-600">
            <li>
              🚚 Delivery:{" "}
              {zones.map((z) => `${z.name} ${formatUGX(z.fee)}`).join(" · ")}
            </li>
            <li>💵 Pay cash or Mobile Money on delivery</li>
            <li>↩️ Return within 7 days if faulty</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
