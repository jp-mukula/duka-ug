import { Suspense } from "react";
import type { Metadata } from "next";
import { searchProducts } from "@/lib/data";
import { ProductGrid } from "@/components/ProductCard";

export const metadata: Metadata = { title: "Search" };

// The search words come from the URL: /search?q=phone
// They are different on every visit, so that part of the page is
// rendered on request inside <Suspense>, while the rest is ready instantly.
export default function SearchPage(props: PageProps<"/search">) {
  return (
    <Suspense fallback={<p className="text-gray-500">Searching…</p>}>
      <Results searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Results({
  searchParams,
}: {
  searchParams: PageProps<"/search">["searchParams"];
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const results = await searchProducts(query);

  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">
        {query ? `Results for "${query}"` : "Type something to search"}
      </h1>
      {query && results.length === 0 && (
        <p className="text-gray-600">No products found. Try another word, like &quot;phone&quot; or &quot;rice&quot;.</p>
      )}
      <ProductGrid products={results} />
    </div>
  );
}
