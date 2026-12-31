import Link from "next/link";
import { StatusBadge } from "@/components/order-summary";
import { requireAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import { formatDate, formatINR, ORDER_STATUS_LABELS } from "@/lib/format";
import { str } from "@/lib/params";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = str(sp.status);
  const q = str(sp.q);
  const supabase = await createClient();
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (status === "to-ship") query = query.in("status", ["paid", "cod_confirmed", "processing"]);
  else if (status && status in ORDER_STATUS_LABELS) query = query.eq("status", status);
  else if (!status) query = query.neq("status", "pending_payment");
  if (q) query = query.or(`order_number.eq.${q.replace(/[^A-Za-z0-9]/g, "")},phone.eq.${q.replace(/\D/g, "") || "0"}`);
  const { data } = await query;
  const orders = (data ?? []) as Order[];
  const { data: notes } = await supabase.from("order_admin_notes").select("order_id, note").in("order_id", orders.map((o) => o.id));
  const noteFor = new Map((notes ?? []).map((n) => [n.order_id as string, n.note as string]));
  for (const o of orders) o.admin_note = noteFor.get(o.id) ?? o.admin_note;

  const tabs = [
    { key: "", label: "All" },
    { key: "to-ship", label: "To ship" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" },
    { key: "pending_payment", label: "Unpaid" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Orders</h1>
      {!env.orderEmailsEnabled() && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Order emails are off, so you and your customers get no emails about orders. Add BREVO_API_KEY in Vercel to turn them on (see README, Order emails).
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.key ? `/admin/orders?status=${t.key}` : "/admin/orders"}
            className={`rounded-full border px-3 py-1 text-sm ${(status ?? "") === t.key ? "border-brand-600 bg-brand-50 text-brand-700" : "border-stone-300"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <form className="flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Order number (HL1001) or phone" className="input max-w-xs" />
        <button className="btn-outline">Find</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-muted">
            <tr>
              <th className="p-3">Order</th><th className="p-3">Date</th><th className="p-3">Customer</th>
              <th className="p-3">Payment</th><th className="p-3">Total</th><th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-stone-50">
                <td className="p-3"><Link href={`/admin/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">#{o.order_number}</Link></td>
                <td className="p-3 whitespace-nowrap">{formatDate(o.created_at)}</td>
                <td className="p-3">{o.shipping_name}<br /><span className="text-muted">{o.city}, {o.pincode}</span></td>
                <td className="p-3">{o.payment_method === "cod" ? "COD" : "Online"}</td>
                <td className="p-3">{formatINR(o.total_paise)}</td>
                <td className="p-3"><StatusBadge status={o.status} />{o.admin_note && <span title={o.admin_note}> ⚠️</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-6 text-center text-muted">No orders here.</p>}
      </div>
    </div>
  );
}
