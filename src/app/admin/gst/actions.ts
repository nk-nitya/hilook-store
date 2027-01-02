"use server";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { gstRateSchema, hsnSchema } from "@/lib/validation";

export type GstState = { ok: boolean; message: string } | null;

export async function saveGst(_prev: GstState, form: FormData): Promise<GstState> {
  await requireAdmin();
  const rows: { id: string; name: string; hsn_code: string | null; gst_rate: number | null }[] = [];
  for (const raw of form.getAll("id")) {
    const id = z.uuid().safeParse(raw);
    if (!id.success) return { ok: false, message: "Please reload the page and try again." };
    const name = String(form.get(`name-${id.data}`) ?? "");
    const hsn = hsnSchema.safeParse(form.get(`hsn-${id.data}`) ?? "");
    const rate = gstRateSchema.safeParse(form.get(`rate-${id.data}`) ?? "");
    if (!hsn.success) return { ok: false, message: `${name}: the HSN code must have 4, 6 or 8 digits. Nothing was saved.` };
    if (!rate.success) return { ok: false, message: `${name}: the GST rate must be between 0 and 40. Nothing was saved.` };
    rows.push({ id: id.data, name, hsn_code: hsn.data, gst_rate: rate.data });
  }
  const supabase = await createClient();
  const results = await Promise.all(
    rows.map(({ id, hsn_code, gst_rate }) => supabase.from("categories").update({ hsn_code, gst_rate }).eq("id", id)),
  );
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/gst");
  const error = results.find((r) => r.error)?.error;
  if (error) {
    console.error("save gst", error.message);
    return { ok: false, message: "Some rows were not saved. Please try again." };
  }
  return { ok: true, message: "Saved. New invoices will use these." };
}
