"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { saveProduct, type FormState } from "@/app/admin/actions";
import type { Category, Product } from "@/lib/types";
import ImageUpload from "./ImageUpload";

// One form for both "Add" and "Edit". When editing, the fields start
// with the product's current values and a hidden "id" is sent.
export default function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  // useActionState runs the Server Action and gives back its result
  // (an error message, if any) plus "pending" while it's working.
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveProduct, {});
  const [uploading, setUploading] = useState(false);

  const input = "mt-1 w-full rounded-md border border-gray-300 px-3 py-2";

  return (
    <form action={formAction} className="space-y-4 rounded-lg bg-white p-4 shadow-sm">
      {product && <input type="hidden" name="id" value={product.id} />}

      <ImageUpload
        initialUrl={product?.imageUrl ?? null}
        fallbackEmoji={product?.emoji ?? "🛍️"}
        onUploadingChange={setUploading}
      />

      <label className="block text-sm">
        Product name *
        <input name="name" required minLength={2} maxLength={120} defaultValue={product?.name} className={input} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          Category *
          <select name="category" required defaultValue={product?.category ?? ""} className={input}>
            <option value="" disabled>Choose…</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Emoji (shown when there&apos;s no photo)
          <input name="emoji" maxLength={8} defaultValue={product?.emoji ?? "🛍️"} className={input} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          Price (UGX) *
          <input name="price" type="number" required min={1} step={1} defaultValue={product?.price} className={input} />
        </label>
        <label className="block text-sm">
          &quot;Was&quot; price (UGX), optional, shows a discount
          <input name="oldPrice" type="number" min={1} step={1} defaultValue={product?.oldPrice ?? ""} className={input} />
        </label>
      </div>

      <label className="block text-sm">
        Description
        <textarea name="description" rows={4} maxLength={2000} defaultValue={product?.description} className={input} />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input name="inStock" type="checkbox" defaultChecked={product?.inStock ?? true} className="size-4" />
        In stock
      </label>

      {state.error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{state.error}</p>}

      <div className="flex gap-2">
        <button
          disabled={pending || uploading}
          className="rounded-md bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
        >
          {pending ? "Saving…" : uploading ? "Wait for the photo…" : "Save product"}
        </button>
        <Link href="/admin" className="rounded-md border border-gray-300 px-5 py-2.5 hover:bg-gray-50">
          Cancel
        </Link>
      </div>
    </form>
  );
}
