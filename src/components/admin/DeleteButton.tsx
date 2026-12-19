"use client";

import { useFormStatus } from "react-dom";

// Asks "are you sure?" before the delete form is sent.
export default function DeleteButton({ name }: { name: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      onClick={(e) => {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) e.preventDefault();
      }}
      className="rounded border border-red-200 px-3 py-1 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? "…" : "Delete"}
    </button>
  );
}
