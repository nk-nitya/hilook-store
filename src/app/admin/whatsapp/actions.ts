"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";
import { sendAndLog } from "@/lib/whatsapp/send";

export type ReplyState = { ok: boolean; message: string } | null;

const waIdSchema = z.string().regex(/^[0-9]{6,20}$/);

export async function sendReply(_prev: ReplyState, form: FormData): Promise<ReplyState> {
  await requireAdmin();
  const parsed = z
    .object({ waId: waIdSchema, text: z.string().trim().min(1, "Type a message first.").max(4000) })
    .safeParse({ waId: form.get("waId"), text: form.get("text") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the message." };
  if (!env.whatsappEnabled()) return { ok: false, message: "WhatsApp is not set up yet. Add the WHATSAPP_* settings in Vercel." };

  const { waId, text } = parsed.data;
  const res = await sendAndLog(waId, { kind: "text", text }, "admin");
  if (!res.ok) {
    const expired = res.code === 131047 || /24 hours|re-engagement/i.test(res.error);
    return {
      ok: false,
      message: expired
        ? "WhatsApp only allows free replies within 24 hours of the customer's last message. Ask them to message you again, or call them."
        : `Not sent: ${res.error}`,
    };
  }
  // A person is now handling this chat, so the bot stays quiet.
  await createAdminClient().from("whatsapp_contacts").update({ needs_reply: false, human_mode: true }).eq("wa_id", waId);
  revalidatePath(`/admin/whatsapp/${waId}`);
  revalidatePath("/admin/whatsapp");
  return { ok: true, message: "Sent." };
}

export async function setChatMode(form: FormData): Promise<void> {
  await requireAdmin();
  const waId = waIdSchema.parse(form.get("waId"));
  const mode = z.enum(["bot", "human", "done"]).parse(form.get("mode"));
  const update =
    mode === "bot" ? { human_mode: false, needs_reply: false, bot_state: {} }
    : mode === "human" ? { human_mode: true }
    : { needs_reply: false };
  await createAdminClient().from("whatsapp_contacts").update(update).eq("wa_id", waId);
  revalidatePath(`/admin/whatsapp/${waId}`);
  revalidatePath("/admin/whatsapp");
}

export async function updateTicket(form: FormData): Promise<void> {
  await requireAdmin();
  const v = z
    .object({ id: z.uuid(), status: z.enum(["open", "in_progress", "resolved"]), admin_note: z.string().max(1000) })
    .parse({ id: form.get("id"), status: form.get("status"), admin_note: form.get("admin_note") ?? "" });
  await createAdminClient()
    .from("support_tickets")
    .update({ status: v.status, admin_note: v.admin_note || null })
    .eq("id", v.id);
  revalidatePath("/admin/tickets");
}
