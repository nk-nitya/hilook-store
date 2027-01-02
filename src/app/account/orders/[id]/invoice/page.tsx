import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { InvoiceDocument } from "@/components/invoice-document";
import { PrintButton } from "@/components/print-button";
import { requireUser } from "@/lib/auth";
import type { Invoice } from "@/lib/invoices";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "GST invoice", robots: { index: false } };

export default async function InvoicePage({ params }: PageProps<"/account/orders/[id]/invoice">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const user = await requireUser(`/account/orders/${id}/invoice`);
  const supabase = await createClient();
  const [{ data: order }, { data: invoice }] = await Promise.all([
    supabase.from("orders").select("user_id").eq("id", id).maybeSingle(),
    supabase.from("invoices").select("invoice_number, issued_at, data").eq("order_id", id).maybeSingle<Invoice>(),
  ]);
  if (!invoice || order?.user_id !== user.id) notFound();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/account/orders/${id}`} className="text-sm text-brand-700 hover:underline">← Order</Link>
        <PrintButton />
      </div>
      <InvoiceDocument data={invoice.data} number={invoice.invoice_number} issuedAt={invoice.issued_at} />
    </div>
  );
}
