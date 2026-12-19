import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSessionClient, getAdminEmail } from "@/lib/supabase/server";
import { rowToProduct, type ProductRow } from "@/lib/data";
import { formatUGX } from "@/lib/config";
import { deleteProduct } from "./actions";
import AdminNav from "@/components/admin/AdminNav";
import ProductImage from "@/components/ProductImage";
import DeleteButton from "@/components/admin/DeleteButton";

// The admin dashboard: a list of every product with Edit / Delete.
// It reads the login cookie, so it's rendered fresh on each visit,
// inside <Suspense>.
export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
      <ProductList />
    </Suspense>
  );
}

async function ProductList() {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/login");

  // Fresh from the database (not cached), so you always see the latest.
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const products = (data as ProductRow[]).map(rowToProduct);

  return (
    <div className="space-y-4">
      <AdminNav email={email} active="products" />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold">Products ({products.length})</h1>
        <Link
          href="/admin/products/new"
          className="rounded-md bg-amber-400 px-4 py-2 font-semibold hover:bg-amber-300"
        >
          + Add product
        </Link>
      </div>

      <ul className="divide-y rounded-lg bg-white shadow-sm">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <div className="w-14 shrink-0">
              <ProductImage product={p} className="rounded text-3xl" />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${p.slug}`} className="block truncate font-medium hover:underline">
                {p.name}
              </Link>
              <p className="text-sm text-gray-600">
                {formatUGX(p.price)} · {p.category}
                {!p.inStock && <span className="text-red-600"> · out of stock</span>}
              </p>
            </div>
            <Link
              href={`/admin/products/${p.id}`}
              className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
            >
              Edit
            </Link>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={p.id} />
              <DeleteButton name={p.name} />
            </form>
          </li>
        ))}
        {products.length === 0 && (
          <li className="p-6 text-center text-gray-600">No products yet. Add your first one!</li>
        )}
      </ul>
    </div>
  );
}
