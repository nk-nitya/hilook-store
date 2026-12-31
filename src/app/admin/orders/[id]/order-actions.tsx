"use client";
import { useActionState, useState } from "react";
import { ORDER_STATUS_LABELS } from "@/lib/format";
import type { Order } from "@/lib/types";
import { assignCourierAction, createShipmentAction, updateOrder, type OrderActionState } from "../actions";

function Msg({ state }: { state: OrderActionState }) {
  if (!state) return null;
  return <p className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>;
}

export function OrderActions({ order, shiprocketEnabled }: { order: Order; shiprocketEnabled: boolean }) {
  const [updState, upd, updPending] = useActionState(updateOrder, null);
  const [shipState, ship, shipPending] = useActionState(createShipmentAction, null);
  const [awbState, awb, awbPending] = useActionState(assignCourierAction, null);
  const [status, setStatus] = useState(order.status === "pending_payment" || order.status === "payment_failed" ? "cancelled" : order.status);
  const closing = status === "cancelled" || status === "refunded";
  const leftTheShop = order.status === "shipped" || order.status === "delivered";
  const canShip = ["paid", "cod_confirmed", "processing"].includes(order.status);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Delivery with Shiprocket</h2>
        {!shiprocketEnabled ? (
          <p className="text-sm text-muted">
            Shiprocket is not connected yet. Add the Shiprocket settings in Vercel (see README), or ship by hand and type the tracking number below.
          </p>
        ) : (
          <>
            <p className="text-sm">
              Shipment: {order.shiprocket_shipment_id ? `#${order.shiprocket_shipment_id}` : "not created"}
              {order.awb_code && ` · AWB ${order.awb_code}`}
            </p>
            {!order.shiprocket_shipment_id && (
              <form action={ship}>
                <input type="hidden" name="id" value={order.id} />
                <button className="btn" disabled={shipPending || !canShip}>{shipPending ? "Creating..." : "1. Create shipment"}</button>
              </form>
            )}
            {order.shiprocket_shipment_id && !order.awb_code && (
              <form action={awb}>
                <input type="hidden" name="id" value={order.id} />
                <button className="btn" disabled={awbPending}>{awbPending ? "Assigning..." : "2. Assign courier and request pickup"}</button>
              </form>
            )}
            <Msg state={shipState} />
            <Msg state={awbState} />
            <p className="text-xs text-muted">Print the label and invoice from your Shiprocket dashboard.</p>
          </>
        )}
      </section>

      <form action={upd} className="card space-y-3 p-5">
        <h2 className="font-semibold">Update order</h2>
        <input type="hidden" name="id" value={order.id} />
        <label className="block">
          <span className="label">Status</span>
          <select name="status" value={status} onChange={(e) => setStatus(e.target.value)} className="input">
            {["paid", "cod_confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"].map((s) => (
              <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </label>
        {closing && order.stock_taken_at && (
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="return_stock" defaultChecked={!leftTheShop} className="mt-1" />
            <span>Put the items back in stock{leftTheShop && <span className="text-muted"> (only if you have them back and they can be sold again)</span>}</span>
          </label>
        )}
        {closing && order.shiprocket_shipment_id && <p className="text-sm text-amber-800">Please also cancel this shipment in Shiprocket.</p>}
        <div className="grid grid-cols-2 gap-2">
          <label><span className="label">Courier</span><input name="courier_name" defaultValue={order.courier_name ?? ""} className="input" /></label>
          <label><span className="label">Tracking number</span><input name="awb_code" defaultValue={order.awb_code ?? ""} className="input" /></label>
        </div>
        <label className="block">
          <span className="label">Private note</span>
          <textarea name="admin_note" rows={2} defaultValue={order.admin_note ?? ""} className="input" />
        </label>
        <button className="btn" disabled={updPending}>{updPending ? "Saving..." : "Save"}</button>
        <Msg state={updState} />
        <p className="text-xs text-muted">Refunds for online payments are made from the Razorpay dashboard. Then set the status to Refunded here.</p>
      </form>
    </div>
  );
}
