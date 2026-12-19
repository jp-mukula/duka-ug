import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategory, getProductsInCategory } from "@/lib/data";
import { ProductGrid } from "@/components/ProductCard";

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(
  props: PageProps<"/category/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: (await getCategory(slug))?.name ?? "Category not found" };
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-white" />}>
      <CategoryProducts params={props.params} />
    </Suspense>
  );
}

async function CategoryProducts({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const items = await getProductsInCategory(slug);

  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">
        {category.emoji} {category.name}{" "}
        <span className="text-sm font-normal text-gray-500">({items.length} products)</span>
      </h1>
      {items.length > 0 ? (
        <ProductGrid products={items} />
      ) : (
        <p className="text-gray-600">No products here yet.</p>
      )}
    </div>
  );
}
