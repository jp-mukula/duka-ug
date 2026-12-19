"use server";
// ─────────────────────────────────────────────────────────────
// ADMIN SERVER ACTIONS
//
// These functions run on the server when the admin submits a form.
// Anyone on the internet could call them directly, so EVERY one
// first checks that the caller is a logged-in admin. The database
// rules (supabase/schema.sql) check again, as a second lock.
// ─────────────────────────────────────────────────────────────

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { createSessionClient, getAdminEmail } from "@/lib/supabase/server";
import { PRODUCT_IMAGES_BUCKET, SUPABASE_URL } from "@/lib/supabase/clients";
import { CATALOGUE_TAG } from "@/lib/data";

export type FormState = { error?: string };

const IMAGE_URL_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

// "Ladies' Kitenge Dress" → "ladies-kitenge-dress"
function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Reads and checks the form. Returns an error message, or clean data.
function readProductForm(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const category = String(form.get("category") ?? "");
  const price = Number(form.get("price"));
  const oldPriceRaw = String(form.get("oldPrice") ?? "").trim();
  const oldPrice = oldPriceRaw ? Number(oldPriceRaw) : null;
  const description = String(form.get("description") ?? "").trim();
  const emoji = String(form.get("emoji") ?? "").trim() || "🛍️";
  const imageUrl = String(form.get("imageUrl") ?? "").trim() || null;
  const inStock = form.get("inStock") === "on";

  if (name.length < 2 || name.length > 120) return { error: "Name must be 2 to 120 characters." };
  if (!category) return { error: "Choose a category." };
  if (!Number.isInteger(price) || price <= 0) return { error: "Price must be a whole number of shillings, above 0." };
  if (oldPrice !== null && (!Number.isInteger(oldPrice) || oldPrice <= price))
    return { error: "The 'was' price must be higher than the price (or leave it empty)." };
  if (description.length > 2000) return { error: "Description is too long (2000 characters max)." };
  if ([...emoji].length > 4) return { error: "Use a single emoji." };
  // Only accept photos from our own storage bucket.
  if (imageUrl && !imageUrl.startsWith(IMAGE_URL_PREFIX)) return { error: "Invalid photo." };

  return {
    data: {
      name,
      category,
      price,
      old_price: oldPrice,
      description,
      emoji,
      image_url: imageUrl,
      in_stock: inStock,
    },
  };
}

// Deletes a photo from storage, if it's one of ours.
async function removeImage(
  supabase: Awaited<ReturnType<typeof createSessionClient>>,
  url: string | null | undefined,
) {
  if (url?.startsWith(IMAGE_URL_PREFIX)) {
    await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([url.slice(IMAGE_URL_PREFIX.length)]);
  }
}

// Creates a product, or updates it when the form has an id.
export async function saveProduct(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await getAdminEmail())) return { error: "You must be logged in as an admin." };

  const parsed = readProductForm(form);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createSessionClient();
  const id = String(form.get("id") ?? "");

  if (id) {
    // Editing: keep the same slug so old links keep working.
    const { data: before } = await supabase.from("products").select("image_url").eq("id", id).single();
    const { error } = await supabase.from("products").update(parsed.data).eq("id", id);
    if (error) return { error: `Could not save: ${error.message}` };
    if (before?.image_url && before.image_url !== parsed.data.image_url) {
      await removeImage(supabase, before.image_url); // photo was replaced
    }
  } else {
    let slug = slugify(parsed.data.name) || "product";
    const { data: taken } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
    if (taken) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;

    const { error } = await supabase.from("products").insert({ ...parsed.data, slug });
    if (error) return { error: `Could not save: ${error.message}` };
  }

  updateTag(CATALOGUE_TAG); // the shop shows the change immediately
  redirect("/admin");
}

export async function deleteProduct(form: FormData) {
  if (!(await getAdminEmail())) throw new Error("Not allowed");

  const id = String(form.get("id") ?? "");
  const supabase = await createSessionClient();
  const { data: product } = await supabase.from("products").select("image_url").eq("id", id).single();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await removeImage(supabase, product?.image_url);

  updateTag(CATALOGUE_TAG);
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

const ORDER_STATUSES = ["new", "confirmed", "out_for_delivery", "delivered", "cancelled"];

// Change an order's status and paid flag (from the order detail page).
export async function updateOrder(form: FormData) {
  if (!(await getAdminEmail())) throw new Error("Not allowed");

  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!ORDER_STATUSES.includes(status)) throw new Error("Invalid status");

  const supabase = await createSessionClient();
  const { error } = await supabase
    .from("orders")
    .update({ status, paid: form.get("paid") === "on" })
    .eq("id", id);
  if (error) throw new Error(error.message);

  refresh(); // show the saved values
}
