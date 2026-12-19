import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSessionClient, getAdminEmail } from "@/lib/supabase/server";
import { formatPhone, formatUGX, orderStatusLabels, paymentLabels, shop } from "@/lib/config";
import type { OrderStatus, PaymentMethod } from "@/lib/types";
import AdminNav from "@/components/admin/AdminNav";
import { updateOrder } from "../../actions";

// One order: customer details, items, and a form to update it.
export default function OrderDetailPage(props: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
      <OrderDetail params={props.params} />
    </Suspense>
  );
}

type FullOrder = {
  id: string;
  code: string;
  customer_name: string;
  phone: string;
  zone: string;
  address: string;
  payment_method: PaymentMethod;
  status: OrderStatus;
  paid: boolean;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  order_items: { id: number; name: string; unit_price: number; qty: number }[];
};

async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/login");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items (id, name, unit_price, qty)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const order = data as FullOrder;

  const greeting = `Hello ${order.customer_name}, this is ${shop.name} about your order ${order.code} (${formatUGX(order.total)}).`;

  return (
    <div className="space-y-4">
      <AdminNav email={email} active="orders" />
      <Link href="/admin/orders" className="text-sm text-emerald-700 underline">← All orders</Link>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-1 rounded-lg bg-white p-4 text-sm shadow-sm">
          <h1 className="mb-2 text-xl font-bold">Order {order.code}</h1>
          <p><strong>{order.customer_name}</strong></p>
          <p>📞 {formatPhone(order.phone)}</p>
          <p>📍 {order.address} ({order.zone})</p>
          <p>💵 {paymentLabels[order.payment_method]}</p>
          <p className="text-gray-500">
            Placed {new Date(order.created_at).toLocaleString("en-GB", { timeZone: "Africa/Kampala", dateStyle: "medium", timeStyle: "short" })}
          </p>
          <div className="flex gap-2 pt-2">
            <a href={`tel:+${order.phone}`} className="flex-1 rounded-md bg-emerald-700 py-2 text-center font-semibold text-white">
              Call
            </a>
            <a
              href={`https://wa.me/${order.phone}?text=${encodeURIComponent(greeting)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-md border border-emerald-700 py-2 text-center font-semibold text-emerald-700"
            >
              WhatsApp
            </a>
          </div>
        </section>

        <section className="space-y-2 rounded-lg bg-white p-4 text-sm shadow-sm">
          {order.order_items.map((item) => (
            <p key={item.id} className="flex justify-between gap-2">
              <span>{item.qty} × {item.name}</span>
              <span className="shrink-0">{formatUGX(item.qty * item.unit_price)}</span>
            </p>
          ))}
          <hr />
          <p className="flex justify-between"><span>Delivery</span><span>{formatUGX(order.delivery_fee)}</span></p>
          <p className="flex justify-between text-base font-bold"><span>Total to collect</span><span>{formatUGX(order.total)}</span></p>
        </section>
      </div>

      <form action={updateOrder} className="flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm">
        <input type="hidden" name="id" value={order.id} />
        <label className="text-sm">
          Status
          <select name="status" defaultValue={order.status} className="mt-1 block rounded-md border border-gray-300 px-3 py-2">
            {Object.entries(orderStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="paid" defaultChecked={order.paid} className="size-4" />
          Payment received
        </label>
        <button className="rounded-md bg-amber-400 px-5 py-2 font-semibold hover:bg-amber-300">Save</button>
      </form>
    </div>
  );
}
