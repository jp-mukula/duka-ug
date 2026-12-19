// Shows the product photo, or the emoji if there is no photo yet.
//
// We use a plain <img> rather than Next.js's <Image>: photos are
// already shrunk to a small WebP file when the admin uploads them
// (see components/admin/ImageUpload.tsx), so there's nothing left to
// optimise, and it avoids the image limits on free hosting plans.

type Props = {
  product: { name: string; emoji: string; imageUrl: string | null };
  className?: string;
  priority?: boolean; // true for the big photo at the top of a page
};

export default function ProductImage({ product, className = "", priority }: Props) {
  return (
    <div
      className={`flex aspect-square items-center justify-center overflow-hidden bg-emerald-50 ${className}`}
    >
      {product.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.imageUrl}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden>{product.emoji}</span>
      )}
    </div>
  );
}
