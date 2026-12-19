import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminEmail } from "@/lib/supabase/server";
import { getCategories } from "@/lib/data";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  if (!(await getAdminEmail())) redirect("/admin/login");
  const categories = await getCategories();
  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Add a product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
