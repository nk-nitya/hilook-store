import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSummary, StatusBadge } from "@/components/order-summary";
import { requireUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { trackShipment, type TrackingInfo } from "@/lib/shiprocket";
import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";
import { z } from "zod";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();
  const user = await requireUser(`/account/orders/${id}`);
  const supabase = await createClient();
  // Security rules make sure customers can only see their own orders.
  const { data: order } = await supabase.from("orders").select("*").eq("id", id).maybeSingle<Order>();
  if (!order || order.user_id !== user.id) notFound();
  const [{ data: items }, { data: invoice }] = await Promise.all([
    supabase.from("order_items").select("*").eq("order_id", id),
    supabase.from("invoices").select("invoice_number").eq("order_id", id).maybeSingle(),
  ]);

  let tracking: TrackingInfo | null = null;
  if (order.shiprocket_shipment_id && order.awb_code && env.shiprocketEnabled()) {
    tracking = await trackShipment(order.shiprocket_shipment_id).catch(() => null);
  }

  return (
    <div className="space-y-6">
      {sp.placed === "1" && (
        <div className="rounded-2xl bg-green-50 p-5 text-green-900">
          <p className="text-lg font-semibold">Thank you! Your order has been placed.</p>
          <p className="text-sm">We will send updates to {order.email}.</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl">Order #{order.order_number}</h1>
        <StatusBadge status={order.status} />
      </div>
      {order.status === "pending_payment" && (
        <p className="text-sm text-amber-800">
          We are waiting for payment confirmation. If money was deducted, this page will update within a few minutes.
        </p>
      )}

      {(order.awb_code || tracking) && (
        <section className="card p-5 text-sm">
          <h2 className="mb-2 font-semibold">Tracking</h2>
          {order.courier_name && <p>Courier: {order.courier_name}</p>}
          {order.awb_code && <p>Tracking number (AWB): {order.awb_code}</p>}
          {tracking?.status && <p className="mt-1 font-medium">Status: {tracking.status}</p>}
          {tracking?.url && (
            <a href={tracking.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-brand-700 underline">
              Track on the courier website
            </a>
          )}
          {tracking && tracking.events.length > 0 && (
            <ol className="mt-3 space-y-1 border-l-2 border-brand-200 pl-3">
              {tracking.events.map((e, i) => (
                <li key={i}>
                  <span className="text-muted">{e.date}</span> · {e.activity} {e.location && `(${e.location})`}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <OrderSummary order={order} items={(items ?? []) as OrderItem[]} />
      {invoice && (
        <p>
          <Link href={`/account/orders/${order.id}/invoice`} className="btn-outline">View GST invoice</Link>
        </p>
      )}
      <Link href="/account" className="text-sm text-brand-700 hover:underline">← All orders</Link>
    </div>
  );
}
