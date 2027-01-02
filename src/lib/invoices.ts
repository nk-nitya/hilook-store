import "server-only";
import { buildInvoice, findState, type GstDetails, type InvoiceData } from "@/lib/gst";
import { createAdminClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";

export type Invoice = { invoice_number: string; issued_at: string; data: InvoiceData };

type Row = { id: string; hsn_code: string | null; gst_rate: number | null };
type Draft = { data: InvoiceData; missing: string[]; problem: string | null };

/** Works out an order's invoice without saving it. "missing" names the items with no HSN code or rate yet. */
export async function draftInvoice(order: Order, items: OrderItem[]): Promise<Draft> {
  const db = createAdminClient();
  const ids = items.map((i) => i.product_id).filter((x): x is string => Boolean(x));
  const [{ data: products, error }, { data: categories, error: catError }] = await Promise.all([
    db.from("products").select("id, category_id, hsn_code, gst_rate").in("id", ids),
    db.from("categories").select("id, parent_id, hsn_code, gst_rate"),
  ]);
  const notReady = error ?? catError;
  if (notReady) console.error("invoice details", notReady.message);

  const category = new Map(((categories ?? []) as (Row & { parent_id: string | null })[]).map((c) => [c.id, c]));
  const missing: string[] = [];
  const details: GstDetails[] = items.map((item) => {
    const product = ((products ?? []) as (Row & { category_id: string | null })[]).find((p) => p.id === item.product_id);
    const own = product?.category_id ? category.get(product.category_id) : undefined;
    const parent = own?.parent_id ? category.get(own.parent_id) : undefined;
    // The product's own details win, then its category's, then the main category's.
    const from = [product, own, parent];
    const hsn = from.find((x) => x?.hsn_code)?.hsn_code;
    const rate = from.find((x) => x?.gst_rate != null)?.gst_rate;
    if (!hsn || rate == null) missing.push(item.name);
    return { hsn: hsn ?? "", rate: Number(rate ?? 0) };
  });

  const testPayment = order.payment_method === "razorpay" && (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "").startsWith("rzp_test_");
  const problem = notReady
    ? "Run 0009_gst_invoices.sql in Supabase first."
    : items.length === 0
      ? "This order has no items."
      : missing.length
        ? `Add the HSN code and GST rate in Admin > GST for: ${missing.join(", ")}.`
        : !findState(order.state)
          ? `"${order.state}" is not a state name we know, so the type of GST is unclear. Please tell your developer.`
          : testPayment
            ? "This order was paid with Razorpay test money, so it needs no invoice."
            : null;
  return { data: buildInvoice(order, items, details), missing, problem };
}

/** Gives a confirmed order its GST invoice. Safe to call twice: it keeps the first one. */
export async function issueInvoice(orderId: string): Promise<{ ok: boolean; message: string }> {
  const db = createAdminClient();
  const [{ data: order }, { data: items }, { data: existing }] = await Promise.all([
    db.from("orders").select("*").eq("id", orderId).maybeSingle<Order>(),
    db.from("order_items").select("*").eq("order_id", orderId),
    db.from("invoices").select("invoice_number").eq("order_id", orderId).maybeSingle(),
  ]);
  if (!order) return { ok: false, message: "Order not found." };
  if (existing) return { ok: true, message: `Invoice ${existing.invoice_number} already exists.` };
  const draft = await draftInvoice(order, (items ?? []) as OrderItem[]);
  if (draft.problem) return { ok: false, message: draft.problem };
  if (draft.data.totals.totalPaise !== order.total_paise) return { ok: false, message: "The items do not add up to the order total. Please check the order." };
  const { data: number, error } = await db.rpc("issue_invoice", { p_order_id: orderId, p_data: draft.data });
  if (error) {
    console.error("issue invoice", error.message);
    return { ok: false, message: "The invoice could not be created. Please try again from the order page." };
  }
  return { ok: true, message: `Invoice ${number} created.` };
}
