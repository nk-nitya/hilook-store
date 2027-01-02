"use client";
import Link from "next/link";
import { useActionState } from "react";
import { createInvoiceAction } from "../actions";

export function InvoiceCard({ orderId, status, invoiceNumber }: { orderId: string; status: string; invoiceNumber: string | null }) {
  const [state, action, pending] = useActionState(createInvoiceAction, null);
  const confirmed = ["paid", "cod_confirmed", "processing", "shipped", "delivered"].includes(status);
  if (!invoiceNumber && !confirmed) return null;
  const closed = status === "cancelled" || status === "refunded";

  return (
    <section className="card space-y-3 p-5">
      <h2 className="font-semibold">GST invoice</h2>
      <p className="text-sm text-muted">
        {invoiceNumber
          ? `Invoice ${invoiceNumber}. Print it, sign it and put it in the parcel.`
          : "Create it when you pack the order. If you forget, it is made when the order is marked as shipped. An invoice cannot be changed afterwards."}
      </p>
      {closed && <p className="text-sm text-amber-800">This order had an invoice before it was closed. Ask your CA for a credit note.</p>}
      <div className="flex flex-wrap gap-3">
        {!invoiceNumber && (
          <form action={action}>
            <input type="hidden" name="id" value={orderId} />
            <button className="btn" disabled={pending}>{pending ? "Creating..." : "Create invoice"}</button>
          </form>
        )}
        <Link href={`/admin/orders/${orderId}/invoice`} className={invoiceNumber ? "btn" : "btn-outline"}>{invoiceNumber ? "Open and print" : "Preview"}</Link>
      </div>
      {state && <p className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>}
    </section>
  );
}
