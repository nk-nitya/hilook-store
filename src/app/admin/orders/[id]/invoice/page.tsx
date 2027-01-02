import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { InvoiceDocument } from "@/components/invoice-document";
import { PrintButton } from "@/components/print-button";
import { requireAdmin } from "@/lib/auth";
import { draftInvoice, type Invoice } from "@/lib/invoices";
import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";

export default async function AdminInvoicePage({ params }: PageProps<"/admin/orders/[id]/invoice">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const [{ data: order }, { data: items }, { data: invoice }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle<Order>(),
    supabase.from("order_items").select("*").eq("order_id", id),
    supabase.from("invoices").select("invoice_number, issued_at, data").eq("order_id", id).maybeSingle<Invoice>(),
  ]);
  if (!order) notFound();
  const draft = invoice ? null : await draftInvoice(order, (items ?? []) as OrderItem[]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/admin/orders/${id}`} className="text-sm text-brand-700 hover:underline">← Order #{order.order_number}</Link>
        {invoice && <PrintButton />}
      </div>
      {draft && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 print:hidden">
          This is only a preview. {draft.problem ?? "Press Create invoice on the order page to make the real one."}
        </p>
      )}
      <InvoiceDocument
        data={invoice?.data ?? draft!.data}
        number={invoice?.invoice_number ?? null}
        issuedAt={invoice?.issued_at ?? null}
        missing={draft?.missing}
      />
    </div>
  );
}
