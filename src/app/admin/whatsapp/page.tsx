import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

type ChatRow = {
  wa_id: string;
  profile_name: string | null;
  human_mode: boolean;
  needs_reply: boolean;
  last_message_at: string;
  last_message_preview: string | null;
};

export default async function AdminWhatsAppPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("whatsapp_contacts")
    .select("wa_id, profile_name, human_mode, needs_reply, last_message_at, last_message_preview")
    .order("needs_reply", { ascending: false })
    .order("last_message_at", { ascending: false })
    .limit(200);
  const chats = (data ?? []) as ChatRow[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-serif text-3xl">WhatsApp chats</h1>
        <Link href="/admin/tickets" className="btn-outline">Support tickets</Link>
      </div>
      {!env.whatsappEnabled() && (
        <p className="card p-4 text-sm">
          The WhatsApp bot is not connected yet. Follow the &quot;WhatsApp chatbot&quot; steps in the README, then add the WHATSAPP_* settings in Vercel.
        </p>
      )}
      {error && <p className="text-sm text-red-700">Run supabase/migrations/0003_whatsapp.sql in Supabase first. ({error.message})</p>}
      <div className="card divide-y divide-stone-200">
        {chats.length === 0 && <p className="p-4 text-sm text-muted">No WhatsApp messages yet.</p>}
        {chats.map((c) => (
          <Link key={c.wa_id} href={`/admin/whatsapp/${c.wa_id}`} className="flex items-start justify-between gap-3 p-4 hover:bg-stone-50">
            <div className="min-w-0">
              <p className="font-medium">
                {c.profile_name || "Customer"} <span className="text-sm font-normal text-muted">+{c.wa_id}</span>
              </p>
              <p className="truncate text-sm text-muted">{c.last_message_preview}</p>
            </div>
            <div className="shrink-0 text-right text-xs">
              <p className="text-muted">{formatDate(c.last_message_at)}</p>
              {c.needs_reply && <span className="mt-1 inline-block rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-700">Needs reply</span>}
              {!c.needs_reply && c.human_mode && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">With team</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
