import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSessionClient, getAdminEmail } from "@/lib/supabase/server";
import { formatPhone, formatUGX, orderStatusLabels } from "@/lib/config";
import type { OrderStatus } from "@/lib/types";
import AdminNav from "@/components/admin/AdminNav";

// All orders, newest first, with tabs to filter by status.
export default function OrdersPage(props: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
      <OrderList searchParams={props.searchParams} />
    </Suspense>
  );
}

const FILTERS: { value: OrderStatus | "open" | "all"; label: string }[] = [
  { value: "open", label: "To do" },
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

const statusColors: Record<OrderStatus, string> = {
  new: "bg-amber-100 text-amber-900",
  confirmed: "bg-blue-100 text-blue-900",
  out_for_delivery: "bg-purple-100 text-purple-900",
  delivered: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-gray-200 text-gray-700",
};

type OrderRow = {
  id: string;
  code: string;
  customer_name: string;
  phone: string;
  zone: string;
  status: OrderStatus;
  paid: boolean;
  total: number;
  created_at: string;
};

async function OrderList({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/login");

  const { status } = await searchParams;
  const filter = FILTERS.find((f) => f.value === status)?.value ?? "open";

  const supabase = await createSessionClient();
  let query = supabase
    .from("orders")
    .select("id, code, customer_name, phone, zone, status, paid, total, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  // "To do" = everything not finished yet
  if (filter === "open") query = query.in("status", ["new", "confirmed", "out_for_delivery"]);
  else if (filter !== "all") query = query.eq("status", filter);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const orders = data as OrderRow[];

  return (
    <div>
      <AdminNav email={email} active="orders" />
      <h1 className="mb-2 text-xl font-bold">Orders</h1>

      <div className="mb-3 flex gap-1 overflow-x-auto text-sm whitespace-nowrap">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={`/admin/orders?status=${f.value}`}
            className={`rounded-full border px-3 py-1 ${f.value === filter ? "border-emerald-700 bg-emerald-700 text-white" : "border-gray-300 bg-white"}`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <ul className="divide-y rounded-lg bg-white shadow-sm">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3 hover:bg-gray-50">
              <span className="font-mono font-semibold">{o.code}</span>
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${statusColors[o.status]}`}>
                {orderStatusLabels[o.status]}
              </span>
              {o.paid && <span className="text-xs text-emerald-700">✓ paid</span>}
              <span className="ml-auto font-semibold">{formatUGX(o.total)}</span>
              <span className="w-full text-sm text-gray-600">
                {o.customer_name} · {formatPhone(o.phone)} · {o.zone} ·{" "}
                {new Date(o.created_at).toLocaleString("en-GB", { timeZone: "Africa/Kampala", dateStyle: "short", timeStyle: "short" })}
              </span>
            </Link>
          </li>
        ))}
        {orders.length === 0 && <li className="p-6 text-center text-gray-600">No orders here.</li>}
      </ul>
    </div>
  );
}
