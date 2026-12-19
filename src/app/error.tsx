"use client";
// Shown instead of a blank or broken page when something fails,
// for example if the database can't be reached.

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-lg bg-white p-8 text-center shadow-sm">
      <p className="text-5xl">😕</p>
      <h1 className="mt-2 text-xl font-bold">Something went wrong</h1>
      <p className="text-gray-600">Please check your internet connection and try again.</p>
      <div className="mt-4 flex justify-center gap-2">
        <button onClick={reset} className="rounded-md bg-amber-400 px-5 py-2 font-semibold">
          Try again
        </button>
        <Link href="/" className="rounded-md border border-gray-300 px-5 py-2">
          Home
        </Link>
      </div>
    </div>
  );
}
