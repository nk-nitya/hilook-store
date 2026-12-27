"use server";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { COMPLAINT_TOPICS, complaintSchema } from "@/lib/validation";

export type ComplaintState = {
  error?: string;
  values?: Record<string, string>;
  /** The saved complaint, shown back so the customer has a copy. */
  saved?: { number: string; date: string; topic: string; name: string; email: string; orderNumber: string; message: string };
};

const FIELDS = ["topic", "name", "email", "phone", "orderNumber", "message"] as const;

export async function sendComplaint(_prev: ComplaintState, form: FormData): Promise<ComplaintState> {
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(form.get(k) ?? "")]));
  // A hidden field that people never see. Only spam bots fill it in.
  if (form.get("website")) return { values, error: "Could not send this. Please try again." };
  const parsed = complaintSchema.safeParse(values);
  if (!parsed.success) return { values, error: parsed.error.issues[0].message };
  if (!(await rateLimit("complaint", 5, 60 * 60))) return { values, error: "Too many messages from here. Please try again in an hour." };

  const v = parsed.data;
  const { data: auth } = await (await createClient()).auth.getUser();
  const { data, error } = await createAdminClient()
    .from("complaints")
    .insert({
      user_id: auth.user?.id ?? null,
      topic: v.topic,
      name: v.name,
      email: v.email,
      phone: v.phone || null,
      order_number: v.orderNumber || null,
      message: v.message,
    })
    .select("complaint_number, created_at")
    .single();
  if (error || !data) {
    console.error("complaint", error?.code, error?.message);
    return { values, error: "Could not send this right now. Please email us instead." };
  }
  return {
    saved: {
      number: data.complaint_number,
      date: data.created_at,
      topic: COMPLAINT_TOPICS[v.topic],
      name: v.name,
      email: v.email,
      orderNumber: v.orderNumber,
      message: v.message,
    },
  };
}
