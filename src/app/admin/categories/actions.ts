"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500),
  image_url: z.string().trim().max(1000),
  sort_order: z.coerce.number().int().min(0).max(1000),
});

export async function saveCategory(form: FormData) {
  await requireAdmin();
  const v = schema.parse(Object.fromEntries(["id", "name", "description", "image_url", "sort_order"].map((k) => [k, form.get(k) ?? ""])));
  const supabase = await createClient();
  const row = { name: v.name, description: v.description || null, image_url: v.image_url || null, sort_order: v.sort_order };
  if (v.id) await supabase.from("categories").update(row).eq("id", v.id);
  else await supabase.from("categories").insert({ ...row, slug: slugify(v.name) });
  revalidatePath("/", "layout");
}

export async function deleteCategory(form: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const supabase = await createClient();
  await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/", "layout");
}
