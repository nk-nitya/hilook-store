import { formatDate, formatINR, ORDER_STATUS_LABELS } from "@/lib/format";
import type { Order, OrderItem } from "@/lib/types";

export function StatusBadge({ status }: { status: string }) {
  const color =
    status === "paid" || status === "cod_confirmed" || status === "delivered"
      ? "bg-green-100 text-green-800"
      : status === "shipped" || status === "processing"
        ? "bg-blue-100 text-blue-800"
        : status === "pending_payment"
          ? "bg-amber-100 text-amber-800"
          : "bg-stone-200 text-stone-700";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>{ORDER_STATUS_LABELS[status] ?? status}</span>;
}

export function OrderSummary({ order, items }: { order: Order; items: OrderItem[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="card p-5">
        <h2 className="mb-3 font-semibold">Items</h2>
        <ul className="space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
              <span>
                {i.name}
                {i.variant_name ? ` (${i.variant_name})` : ""} × {i.quantity}
              </span>
              <span>{formatINR(i.unit_price_paise * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-stone-200 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatINR(order.subtotal_paise)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shipping_paise ? formatINR(order.shipping_paise) : "Free"}</dd></div>
          {order.cod_fee_paise > 0 && (
            <div className="flex justify-between"><dt className="text-muted">COD fee</dt><dd>{formatINR(order.cod_fee_paise)}</dd></div>
          )}
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatINR(order.total_paise)}</dd></div>
        </dl>
      </section>
      <section className="card space-y-1 p-5 text-sm">
        <h2 className="mb-2 font-semibold">Delivery to</h2>
        <p>{order.shipping_name}</p>
        <p>{order.address_line1}</p>
        {order.address_line2 && <p>{order.address_line2}</p>}
        <p>{order.city}, {order.state} {order.pincode}</p>
        <p>Phone: {order.phone}</p>
        <p className="pt-2 text-muted">
          Placed {formatDate(order.created_at)} · {order.payment_method === "cod" ? "Cash on delivery" : "Paid online"}
        </p>
      </section>
    </div>
  );
}
