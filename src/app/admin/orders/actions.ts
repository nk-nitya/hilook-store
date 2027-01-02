"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { notifyOrder } from "@/lib/email/send";
import { issueInvoice } from "@/lib/invoices";
import { createShipmentForOrder, stockChanged } from "@/lib/orders";
import { assignCourierAndPickup } from "@/lib/shiprocket";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export type OrderActionState = { ok: boolean; message: string } | null;

const STATUSES = ["paid", "cod_confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;
/** Statuses where the items have not been taken from the shop, or may have gone back. */
const NOT_HOLDING_STOCK = ["pending_payment", "payment_failed", "cancelled", "refunded"];

export async function updateOrder(_prev: OrderActionState, form: FormData): Promise<OrderActionState> {
  await requireAdmin();
  const parsed = z
    .object({
      id: z.uuid(),
      status: z.enum(STATUSES),
      admin_note: z.string().max(1000),
      awb_code: z.string().trim().max(64),
      courier_name: z.string().trim().max(100),
    })
    .safeParse(Object.fromEntries(["id", "status", "admin_note", "awb_code", "courier_name"].map((k) => [k, form.get(k) ?? ""])));
  if (!parsed.success) return { ok: false, message: "Please check the fields." };
  const v = parsed.data;
  const closing = v.status === "cancelled" || v.status === "refunded";
  const db = createAdminClient();
  const { data: before } = await db.from("orders").select("*").eq("id", v.id).single<Order>();
  if (!before) return { ok: false, message: "Order not found." };
  const stockTracked = before.stock_taken_at !== undefined; // false until migration 0007 is run

  // Re-opening an order: take its items out of the shop again.
  if (stockTracked && !closing && NOT_HOLDING_STOCK.includes(before.status)) {
    const { data: stockOk } = await db.rpc("commit_order_stock", { p_order_id: v.id });
    if (stockOk !== true) return { ok: false, message: "There is not enough stock for this order now. Add stock to the product first." };
    stockChanged();
  }

  const supabase = await createClient();
  // Notes live in their own admin-only table, so customers can never read them.
  const notes = supabase.from("order_admin_notes");
  const { error: noteError } = v.admin_note
    ? await notes.upsert({ order_id: v.id, note: v.admin_note, updated_at: new Date().toISOString() })
    : await notes.delete().eq("order_id", v.id);
  const { error } = await supabase
    .from("orders")
    .update({
      status: v.status,
      // Before migration 0006 there is no notes table: keep using the old column.
      ...(noteError ? { admin_note: v.admin_note || null } : {}),
      awb_code: v.awb_code || null,
      courier_name: v.courier_name || null,
    })
    .eq("id", v.id);
  if (error) return { ok: false, message: error.message };

  let message = "Order updated.";
  // The law asks for the invoice by the time the parcel leaves.
  if (v.status === "shipped" && before.status !== "shipped") {
    const invoice = await issueInvoice(v.id);
    if (!invoice.ok) message = `Order updated, but it has no GST invoice. ${invoice.message}`;
  }
  if (closing && form.get("return_stock") === "on") {
    const { data: returned, error: stockError } = await db.rpc("return_order_stock", { p_order_id: v.id });
    if (stockError) {
      console.error("return stock", stockError.message);
      message = "Order updated, but the stock was not returned. Please correct it in Products.";
    } else if (returned === true) {
      stockChanged();
      message = "Order updated. The items are back in stock.";
    }
  }

  // Tell the customer once, when the status really changes. Someone who never
  // paid gets no email about an order they did not finish.
  const wasConfirmed = !["pending_payment", "payment_failed"].includes(before.status);
  if (wasConfirmed && before.status !== v.status && (v.status === "shipped" || closing)) {
    await notifyOrder(v.id, { customer: v.status as "shipped" | "cancelled" | "refunded" });
  }
  revalidatePath(`/admin/orders/${v.id}`);
  return { ok: true, message };
}

export async function createInvoiceAction(_prev: OrderActionState, form: FormData): Promise<OrderActionState> {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const res = await issueInvoice(id);
  revalidatePath(`/admin/orders/${id}`, "layout");
  return res;
}

export async function createShipmentAction(_prev: OrderActionState, form: FormData): Promise<OrderActionState> {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const res = await createShipmentForOrder(id);
  revalidatePath(`/admin/orders/${id}`);
  return res;
}

export async function assignCourierAction(_prev: OrderActionState, form: FormData): Promise<OrderActionState> {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const db = createAdminClient();
  const { data: order } = await db.from("orders").select("shiprocket_shipment_id, awb_code").eq("id", id).single();
  if (!order?.shiprocket_shipment_id) return { ok: false, message: "Create the Shiprocket shipment first." };
  if (order.awb_code) return { ok: true, message: "A courier is already assigned." };
  try {
    const r = await assignCourierAndPickup(order.shiprocket_shipment_id);
    await db.from("orders").update({ awb_code: r.awbCode, courier_name: r.courierName, status: "shipped" }).eq("id", id);
    const invoice = await issueInvoice(id);
    await notifyOrder(id, { customer: "shipped" });
    revalidatePath(`/admin/orders/${id}`);
    return { ok: true, message: `Courier ${r.courierName ?? ""} assigned. Pickup requested. AWB ${r.awbCode}.${invoice.ok ? "" : ` It has no GST invoice. ${invoice.message}`}` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}
