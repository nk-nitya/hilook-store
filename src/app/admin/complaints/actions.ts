"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function updateComplaint(form: FormData) {
  await requireAdmin();
  const v = z
    .object({ id: z.uuid(), status: z.enum(["open", "in_progress", "resolved"]), admin_note: z.string().max(1000) })
    .parse({ id: form.get("id"), status: form.get("status"), admin_note: form.get("admin_note") ?? "" });
  const supabase = await createClient();
  const { error } = await supabase.from("complaints").update({ status: v.status, admin_note: v.admin_note || null }).eq("id", v.id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/complaints");
}
