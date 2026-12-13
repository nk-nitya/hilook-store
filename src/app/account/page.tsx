import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/order-summary";
import { displayName, getProfile, requireUser } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { signOut } from "../login/actions";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const profile = await getProfile();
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
      <section className="flex flex-wrap items-center gap-5 rounded-[1.75rem] border border-sand bg-white/80 p-5 shadow-[0_30px_60px_-40px_rgba(74,28,39,0.6)] sm:p-6">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-white bg-brand-100 font-display text-3xl text-brand-700 ring-1 ring-sand">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- plain img keeps image costs at zero
            <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            displayName(user, profile)[0]?.toUpperCase()
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl">
            Hello, <em className="accent text-brand-600">{profile?.full_name?.split(" ")[0] || displayName(user, profile)}</em>
          </h1>
          <p className="truncate text-sm text-muted">
            {profile?.username ? `@${profile.username} · ` : ""}
            {user.email || (user.phone ? `+${user.phone}` : "")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/account/profile" className="btn">Edit profile</Link>
          <form action={signOut}>
            <button className="btn-outline">Log out</button>
          </form>
        </div>
      </section>
      {profile && !profile.username && (
        <Link href="/account/profile" className="block rounded-2xl border border-dashed border-gold bg-cream p-4 text-sm hover:border-brand-500">
          <b>Finish your profile:</b> pick a username and add a photo. →
        </Link>
      )}
      <h2 className="font-display text-2xl">My <em className="accent text-brand-600">orders</em></h2>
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
