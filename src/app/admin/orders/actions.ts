"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createShipmentForOrder } from "@/lib/orders";
import { assignCourierAndPickup } from "@/lib/shiprocket";
import { createAdminClient, createClient } from "@/lib/supabase/server";

export type OrderActionState = { ok: boolean; message: string } | null;

const STATUSES = ["paid", "cod_confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;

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
  revalidatePath(`/admin/orders/${v.id}`);
  return error ? { ok: false, message: error.message } : { ok: true, message: "Order updated." };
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
    revalidatePath(`/admin/orders/${id}`);
    return { ok: true, message: `Courier ${r.courierName ?? ""} assigned. Pickup requested. AWB ${r.awbCode}.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}
