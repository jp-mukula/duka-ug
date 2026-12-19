import Link from "next/link";
import { signOut } from "@/app/admin/actions";

// The menu at the top of every admin page.
export default function AdminNav({ email, active }: { email: string; active: "products" | "orders" }) {
  const tab = (name: typeof active, href: string, label: string) => (
    <Link
      href={href}
      className={`rounded-md px-3 py-1.5 font-medium ${active === name ? "bg-emerald-700 text-white" : "hover:bg-gray-200"}`}
    >
      {label}
    </Link>
  );
  return (
    <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      {tab("orders", "/admin/orders", "📦 Orders")}
      {tab("products", "/admin", "🏷️ Products")}
      <form action={signOut} className="ml-auto text-gray-600">
        {email} · <button className="text-emerald-700 underline">Log out</button>
      </form>
    </nav>
  );
}
