"use client";
// ─────────────────────────────────────────────────────────────
// PHOTO UPLOAD
//
// Phone cameras take photos of 3–8 MB. Customers on mobile data
// shouldn't download that! So before uploading, we shrink the
// photo IN THE BROWSER to at most 800×800 pixels and save it as
// WebP, usually 40–120 KB. Then it goes straight to Supabase
// Storage, and the form only sends the photo's web address.
// ─────────────────────────────────────────────────────────────

import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/clients";

const MAX_SIZE = 800; // pixels, longest side

async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read photo"))), "image/webp", 0.8),
  );
}

export default function ImageUpload({
  initialUrl,
  fallbackEmoji,
  onUploadingChange,
}: {
  initialUrl: string | null;
  fallbackEmoji: string;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const [url, setUrl] = useState(initialUrl);
  const [status, setStatus] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadingChange(true);
    setStatus("Shrinking photo…");
    try {
      const blob = await shrinkImage(file);
      setStatus(`Uploading ${Math.round(blob.size / 1024)} KB…`);

      const supabase = createBrowserSupabase();
      const path = `${crypto.randomUUID()}.webp`;
      const { error } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
      if (error) throw error;

      setUrl(supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl);
      setStatus(`✓ Photo ready (${Math.round(blob.size / 1024)} KB). Save the product to keep it.`);
    } catch (err) {
      setStatus(`Upload failed: ${err instanceof Error ? err.message : "unknown error"}`);
    } finally {
      onUploadingChange(false);
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-emerald-50 text-5xl">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Product photo" className="size-full object-cover" />
        ) : (
          <span aria-hidden>{fallbackEmoji}</span>
        )}
      </div>
      <div className="space-y-1 text-sm">
        <label className="inline-block cursor-pointer rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-50">
          {url ? "Change photo" : "Add photo"}
          <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
        </label>
        {url && (
          <button type="button" onClick={() => setUrl(null)} className="ml-2 text-red-700 underline">
            Remove
          </button>
        )}
        {status && <p className="text-gray-600">{status}</p>}
        {/* This hidden field is what the form actually sends. */}
        <input type="hidden" name="imageUrl" value={url ?? ""} />
      </div>
    </div>
  );
}
