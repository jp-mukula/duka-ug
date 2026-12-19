import Link from "next/link";
import Form from "next/form";
import { shop } from "@/lib/config";
import { getCategories } from "@/lib/data";
import CartBadge from "./CartBadge";

// The top bar on every page: logo, search box, cart, and category links.
export default async function Header() {
  const categories = await getCategories();
  return (
    <header className="sticky top-0 z-20 bg-emerald-700 text-white shadow">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2">
        <Link href="/" className="shrink-0 text-xl font-extrabold tracking-tight">
          {shop.name.split(" ")[0]}
          <span className="text-amber-300"> {shop.name.split(" ")[1]}</span>
        </Link>

        {/* A normal GET form: it works even before JavaScript loads,
            which matters on slow 3G connections. */}
        <Form action="/search" className="flex flex-1">
          <input
            name="q"
            type="search"
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full min-w-0 rounded-l-md px-3 py-2 text-gray-900 outline-none bg-white"
          />
          <button
            type="submit"
            className="rounded-r-md bg-amber-400 px-3 font-semibold text-gray-900 hover:bg-amber-300"
          >
            Search
          </button>
        </Form>

        <CartBadge />
      </div>

      <nav className="bg-emerald-800">
        <ul className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-3 py-2 text-sm whitespace-nowrap">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} className="hover:text-amber-300">
                {c.emoji} {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
