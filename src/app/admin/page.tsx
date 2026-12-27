import Link from "next/link";
import { StatusBadge } from "@/components/order-summary";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

function thirtyDaysAgo() {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
}

export default async function AdminDashboard() {
  await requireAdmin();
  const supabase = await createClient();
  const since = thirtyDaysAgo();
  const [{ data: recent }, { data: month }, { count: toShip }, { count: lowStock }, { count: productCount }, { count: complaints }] = await Promise.all([
    supabase.from("orders").select("id, order_number, status, total_paise, created_at, shipping_name").neq("status", "pending_payment").order("created_at", { ascending: false }).limit(10),
    supabase.from("orders").select("total_paise").in("status", ["paid", "cod_confirmed", "processing", "shipped", "delivered"]).gte("created_at", since),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["paid", "cod_confirmed", "processing"]),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true).lte("stock", 3),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("complaints").select("id", { count: "exact", head: true }).in("status", ["open", "in_progress"]),
  ]);
  const revenue = (month ?? []).reduce((s, o) => s + o.total_paise, 0);

  const stats = [
    { label: "Sales, last 30 days", value: formatINR(revenue) },
    { label: "Orders, last 30 days", value: String(month?.length ?? 0) },
    { label: "Waiting to ship", value: String(toShip ?? 0), href: "/admin/orders?status=to-ship" },
    { label: "Low stock (3 or fewer)", value: String(lowStock ?? 0), href: "/admin/products?lowstock=1" },
    { label: "Products", value: String(productCount ?? 0), href: "/admin/products" },
    { label: "Complaints to answer", value: String(complaints ?? 0), href: "/admin/complaints" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {stats.map((s) => {
          const inner = (
            <>
              <p className="text-xs text-muted">{s.label}</p>
              <p className="mt-1 text-2xl font-semibold">{s.value}</p>
            </>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="card p-4 hover:border-brand-200">{inner}</Link>
          ) : (
            <div key={s.label} className="card p-4">{inner}</div>
          );
        })}
      </div>
      <section>
        <h2 className="mb-3 font-semibold">Latest orders</h2>
        <div className="card divide-y divide-stone-200">
          {(recent ?? []).map((o) => (
            <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm hover:bg-stone-50">
              <span className="font-medium">#{o.order_number}</span>
              <span>{o.shipping_name}</span>
              <span className="text-muted">{formatDate(o.created_at)}</span>
              <StatusBadge status={o.status} />
              <span className="font-semibold">{formatINR(o.total_paise)}</span>
            </Link>
          ))}
          {(recent ?? []).length === 0 && <p className="p-4 text-sm text-muted">No orders yet.</p>}
        </div>
      </section>
    </div>
  );
}
