import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/order-summary";
import { requireUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { signOut } from "../login/actions";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, status, total_paise, created_at")
    .eq("user_id", user.id)
    .neq("status", "pending_payment")
    .order("created_at", { ascending: false })
    .limit(100);
  const orders = (data ?? []) as Pick<Order, "id" | "order_number" | "status" | "total_paise" | "created_at">[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">My orders</h1>
          <p className="text-sm text-muted">{user.email}</p>
        </div>
        <form action={signOut}>
          <button className="btn-outline">Log out</button>
        </form>
      </div>
      {orders.length === 0 ? (
        <p className="py-10 text-center text-muted">
          No orders yet. <Link href="/" className="text-brand-700 underline">Start shopping</Link>
        </p>
      ) : (
        <ul className="card divide-y divide-stone-200">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-stone-50">
                <span className="font-medium">#{o.order_number}</span>
                <span className="text-sm text-muted">{formatDate(o.created_at)}</span>
                <StatusBadge status={o.status} />
                <span className="font-semibold">{formatINR(o.total_paise)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
