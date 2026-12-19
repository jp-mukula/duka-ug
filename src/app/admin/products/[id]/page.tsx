import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createSessionClient, getAdminEmail } from "@/lib/supabase/server";
import { getCategories, rowToProduct, type ProductRow } from "@/lib/data";
import ProductForm from "@/components/admin/ProductForm";

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
      <EditProduct params={props.params} />
    </Suspense>
  );
}

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminEmail())) redirect("/admin/login");
  const { id } = await params;

  const supabase = await createSessionClient();
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <div>
      <h1 className="mb-3 text-xl font-bold">Edit product</h1>
      <ProductForm categories={await getCategories()} product={rowToProduct(data as ProductRow)} />
    </div>
  );
}
