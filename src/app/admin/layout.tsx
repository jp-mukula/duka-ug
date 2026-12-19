import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/clients";

// Keep admin pages out of Google.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  if (!isSupabaseConfigured) return <SetupNeeded />;
  return <div className="mx-auto max-w-4xl">{children}</div>;
}

function SetupNeeded() {
  return (
    <div className="mx-auto max-w-xl rounded-lg bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Connect Supabase first</h1>
      <p className="mt-2 text-gray-700">
        The admin area needs the database. The shop is showing the sample products for now.
      </p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gray-700">
        <li>Create a free project at supabase.com.</li>
        <li>Run <code>supabase/schema.sql</code>, <code>seed.sql</code> (optional) and <code>002_orders.sql</code> in its SQL Editor.</li>
        <li>
          Put <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>.
        </li>
        <li>Restart <code>npm run dev</code>.</li>
      </ol>
      <p className="mt-3 text-sm text-gray-500">Full steps: docs/GUIDE.md, section 5 (run schema.sql, then 002_orders.sql).</p>
    </div>
  );
}
