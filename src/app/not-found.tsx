import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-lg bg-white p-8 text-center shadow-sm">
      <p className="text-5xl">🤷</p>
      <h1 className="mt-2 text-xl font-bold">Page not found</h1>
      <p className="text-gray-600">This product or page does not exist.</p>
      <Link href="/" className="mt-4 inline-block rounded-md bg-amber-400 px-5 py-2 font-semibold">
        Back to the shop
      </Link>
    </div>
  );
}
