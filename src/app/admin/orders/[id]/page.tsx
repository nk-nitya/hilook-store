import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { OrderSummary, StatusBadge } from "@/components/order-summary";
import { requireAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import { formatDate, formatINR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";
import { InvoiceCard } from "./invoice-card";
import { OrderActions } from "./order-actions";

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const [{ data: order }, { data: items }, { data: payments }, { data: note }, { data: invoice }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle<Order>(),
    supabase.from("order_items").select("*").eq("order_id", id),
    supabase.from("payments").select("*").eq("order_id", id).order("created_at"),
    supabase.from("order_admin_notes").select("note").eq("order_id", id).maybeSingle(),
    supabase.from("invoices").select("invoice_number").eq("order_id", id).maybeSingle(),
  ]);
  if (!order) notFound();
  order.admin_note = note?.note ?? order.admin_note;

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-sm text-brand-700 hover:underline">← Orders</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl">Order #{order.order_number}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-sm text-muted">{order.email} · {order.phone}</p>
      {order.admin_note && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">⚠️ {order.admin_note}</p>}
      <OrderActions order={order} shiprocketEnabled={env.shiprocketEnabled()} />
      <InvoiceCard orderId={order.id} status={order.status} invoiceNumber={invoice?.invoice_number ?? null} />
      <OrderSummary order={order} items={(items ?? []) as OrderItem[]} />
      {(payments ?? []).length > 0 && (
        <section className="card p-5 text-sm">
          <h2 className="mb-2 font-semibold">Payments</h2>
          <ul className="space-y-1">
            {(payments ?? []).map((p) => (
              <li key={p.id}>
                {formatDate(p.created_at)} · {p.status} · {p.method ?? "online"} · {p.amount_paise != null ? formatINR(p.amount_paise) : ""} · {p.razorpay_payment_id}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
