import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { setChatMode } from "../actions";
import { ReplyForm } from "./reply-form";

type Msg = { id: string; direction: "in" | "out"; sent_by: string; body: string; status: string | null; error: string | null; created_at: string };

export default async function AdminChatPage({ params }: PageProps<"/admin/whatsapp/[waId]">) {
  await requireAdmin();
  const { waId } = await params;
  if (!/^[0-9]{6,20}$/.test(waId)) notFound();
  const supabase = await createClient();
  const [{ data: contact }, { data: msgs }, { data: tickets }, { data: orders }] = await Promise.all([
    supabase.from("whatsapp_contacts").select("*").eq("wa_id", waId).maybeSingle(),
    supabase.from("whatsapp_messages").select("id, direction, sent_by, body, status, error, created_at").eq("wa_id", waId).order("created_at", { ascending: false }).limit(200),
    supabase.from("support_tickets").select("ticket_number, status, created_at").eq("wa_id", waId).order("created_at", { ascending: false }).limit(10),
    supabase.from("orders").select("id, order_number, status, created_at").eq("whatsapp_wa_id", waId).order("created_at", { ascending: false }).limit(10),
  ]);
  if (!contact) notFound();
  const messages = ((msgs ?? []) as Msg[]).reverse();
  // eslint-disable-next-line react-hooks/purity -- the page renders on each request
  const now = Date.now();
  const windowOpen = Boolean(contact.last_inbound_at) && now - new Date(contact.last_inbound_at).getTime() < 24 * 60 * 60 * 1000;

  return (
    <div className="space-y-4">
      <Link href="/admin/whatsapp" className="text-sm text-muted hover:underline">← All chats</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl">{contact.profile_name || "Customer"}</h1>
          <p className="text-sm text-muted">
            +{waId} · <a className="underline" href={`https://wa.me/${waId}`} target="_blank" rel="noreferrer">open in WhatsApp</a>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {contact.human_mode ? (
            <form action={setChatMode}>
              <input type="hidden" name="waId" value={waId} />
              <input type="hidden" name="mode" value="bot" />
              <button className="btn-outline">Hand back to bot</button>
            </form>
          ) : (
            <form action={setChatMode}>
              <input type="hidden" name="waId" value={waId} />
              <input type="hidden" name="mode" value="human" />
              <button className="btn-outline">Pause bot, I&apos;ll reply</button>
            </form>
          )}
          {contact.needs_reply && (
            <form action={setChatMode}>
              <input type="hidden" name="waId" value={waId} />
              <input type="hidden" name="mode" value="done" />
              <button className="btn-outline">Mark as handled</button>
            </form>
          )}
        </div>
      </div>
      <p className="text-sm text-muted">
        {contact.human_mode ? "The bot is paused for this customer. Your team replies here." : "The bot is answering this customer."}
        {(tickets ?? []).length > 0 && <> Tickets: {(tickets ?? []).map((t) => `${t.ticket_number} (${t.status})`).join(", ")}.</>}
      </p>
      {(orders ?? []).length > 0 && (
        <p className="text-sm">
          WhatsApp orders:{" "}
          {(orders ?? []).map((o, i) => (
            <span key={o.id}>{i > 0 && ", "}<Link className="underline" href={`/admin/orders/${o.id}`}>{o.order_number}</Link> ({o.status})</span>
          ))}
        </p>
      )}

      <div className="card max-h-[60vh] space-y-2 overflow-y-auto p-4">
        {messages.length === 0 && <p className="text-sm text-muted">No messages.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${m.direction === "out" ? (m.sent_by === "admin" ? "bg-brand-100" : "bg-green-50") : "bg-stone-100"}`}>
              {m.body}
              <p className="mt-1 text-[11px] text-muted">
                {m.direction === "out" ? (m.sent_by === "admin" ? "You" : "Bot") : "Customer"} · {formatDate(m.created_at)}
                {m.status && m.direction === "out" && ` · ${m.status}`}
              </p>
              {m.error && <p className="text-[11px] text-red-700">{m.error}</p>}
            </div>
          </div>
        ))}
      </div>
      <ReplyForm waId={waId} windowOpen={windowOpen} />
    </div>
  );
}
