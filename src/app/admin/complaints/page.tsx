import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { str } from "@/lib/params";
import { createClient } from "@/lib/supabase/server";
import { COMPLAINT_TOPICS } from "@/lib/validation";
import { updateComplaint } from "./actions";

type Complaint = {
  id: string; complaint_number: string; topic: keyof typeof COMPLAINT_TOPICS; name: string; email: string; phone: string | null;
  order_number: string | null; message: string; status: "open" | "in_progress" | "resolved"; admin_note: string | null; created_at: string;
};

const LABELS = { open: "Open", in_progress: "In progress", resolved: "Resolved" } as const;

export default async function AdminComplaintsPage({ searchParams }: PageProps<"/admin/complaints">) {
  await requireAdmin();
  const status = str((await searchParams).status) ?? "active";
  const supabase = await createClient();
  let query = supabase.from("complaints").select("*").order("created_at", { ascending: false }).limit(200);
  if (status === "active") query = query.in("status", ["open", "in_progress"]);
  else if (status in LABELS) query = query.eq("status", status);
  const { data, error } = await query;
  const complaints = (data ?? []) as Complaint[];
  const tabs = [{ key: "active", label: "Open and in progress" }, { key: "resolved", label: "Resolved" }, { key: "all", label: "All" }];

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Complaints and requests</h1>
      <p className="text-sm text-muted">Sent from the website&apos;s complaints page. Reply by email within 48 hours, and settle each one within a month.</p>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.key} href={`/admin/complaints?status=${t.key}`}
            className={`rounded-full border px-3 py-1 text-sm ${status === t.key ? "border-brand-600 bg-brand-50 text-brand-700" : "border-stone-300"}`}>
            {t.label}
          </Link>
        ))}
      </div>
      {error && <p className="text-sm text-red-700">Run supabase/migrations/0006_security.sql in Supabase first. ({error.message})</p>}
      {complaints.length === 0 && !error && <p className="card p-4 text-sm text-muted">Nothing here.</p>}
      {complaints.map((c) => (
        <div key={c.id} className="card space-y-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{c.complaint_number} · {COMPLAINT_TOPICS[c.topic]}</p>
            <p className="text-xs text-muted">{formatDate(c.created_at)}</p>
          </div>
          <p className="text-sm text-muted">{c.name} · {c.email}{c.phone ? ` · ${c.phone}` : ""}{c.order_number ? ` · Order ${c.order_number}` : ""}</p>
          <p className="text-sm break-words whitespace-pre-wrap">{c.message}</p>
          <form action={updateComplaint} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="id" value={c.id} />
            <select name="status" aria-label="Status" defaultValue={c.status} className="input w-auto">
              {Object.entries(LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <input name="admin_note" aria-label="Private note" defaultValue={c.admin_note ?? ""} placeholder="Private note" maxLength={1000} className="input max-w-xs" />
            <button className="btn-outline">Save</button>
            <a href={`mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent(`Your message ${c.complaint_number} to Hi-Look`)}`} className="btn">Reply by email</a>
          </form>
        </div>
      ))}
    </div>
  );
}
