import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function PaymentsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("*, orders(order_number)")
    .order("created_at", { ascending: false })
    .limit(200);
  const payments = (data ?? []) as Array<{
    id: string; order_id: string | null; razorpay_payment_id: string | null; status: string; method: string | null;
    amount_paise: number | null; created_at: string; orders: { order_number: string } | null;
  }>;

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Payments</h1>
      <p className="text-sm text-muted">
        Online payments from Razorpay. Settlements to your bank and refunds are in the{" "}
        <a href="https://dashboard.razorpay.com" target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">Razorpay dashboard</a>.
      </p>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-muted">
            <tr><th className="p-3">Date</th><th className="p-3">Order</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Status</th><th className="p-3">Razorpay ID</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="p-3 whitespace-nowrap">{formatDate(p.created_at)}</td>
                <td className="p-3">{p.order_id ? <Link href={`/admin/orders/${p.order_id}`} className="text-brand-700 hover:underline">#{p.orders?.order_number}</Link> : "-"}</td>
                <td className="p-3">{p.amount_paise != null ? formatINR(p.amount_paise) : "-"}</td>
                <td className="p-3">{p.method ?? "-"}</td>
                <td className={`p-3 ${p.status === "failed" ? "text-red-700" : "text-green-700"}`}>{p.status}</td>
                <td className="p-3 font-mono text-xs">{p.razorpay_payment_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && <p className="p-6 text-center text-muted">No payments yet.</p>}
      </div>
    </div>
  );
}
