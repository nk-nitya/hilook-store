import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { str } from "@/lib/params";
import { createClient } from "@/lib/supabase/server";
import { updateTicket } from "../whatsapp/actions";

type Ticket = {
  id: string; ticket_number: string; wa_id: string | null; customer_name: string | null; phone: string | null;
  message: string; order_number: string | null; status: "open" | "in_progress" | "resolved"; admin_note: string | null; created_at: string;
};

const LABELS = { open: "Open", in_progress: "In progress", resolved: "Resolved" } as const;

export default async function AdminTicketsPage({ searchParams }: PageProps<"/admin/tickets">) {
  await requireAdmin();
  const status = str((await searchParams).status) ?? "active";
  const supabase = await createClient();
  let query = supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(200);
  if (status === "active") query = query.in("status", ["open", "in_progress"]);
  else if (status in LABELS) query = query.eq("status", status);
  const { data, error } = await query;
  const tickets = (data ?? []) as Ticket[];
  const tabs = [{ key: "active", label: "Open and in progress" }, { key: "resolved", label: "Resolved" }, { key: "all", label: "All" }];

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">Support tickets</h1>
      <p className="text-sm text-muted">Customers create these from the WhatsApp bot with &quot;Ask a question&quot;. Reply to them in the WhatsApp chat.</p>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.key} href={`/admin/tickets?status=${t.key}`}
            className={`rounded-full border px-3 py-1 text-sm ${status === t.key ? "border-brand-600 bg-brand-50 text-brand-700" : "border-stone-300"}`}>
            {t.label}
          </Link>
        ))}
      </div>
      {error && <p className="text-sm text-red-700">Run supabase/migrations/0003_whatsapp.sql in Supabase first. ({error.message})</p>}
      {tickets.length === 0 && !error && <p className="card p-4 text-sm text-muted">No tickets here.</p>}
      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="card space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">
                {t.ticket_number} · {t.customer_name || "Customer"} <span className="font-normal text-muted">{t.phone}</span>
              </p>
              <p className="text-xs text-muted">{formatDate(t.created_at)}</p>
            </div>
            <p className="text-sm whitespace-pre-wrap">{t.message}</p>
            {t.order_number && <p className="text-sm">Order: {t.order_number}</p>}
            <form action={updateTicket} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={t.id} />
              <select name="status" defaultValue={t.status} className="input w-auto">
                {Object.entries(LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input name="admin_note" defaultValue={t.admin_note ?? ""} placeholder="Private note" maxLength={1000} className="input max-w-xs" />
              <button className="btn-outline">Save</button>
              {t.wa_id && <Link href={`/admin/whatsapp/${t.wa_id}`} className="btn">Open chat</Link>}
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
