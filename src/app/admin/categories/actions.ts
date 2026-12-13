"use server";
import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/supabase/public";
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
  parent_id: z.union([z.literal(""), z.uuid()]),
});

export async function saveCategory(form: FormData) {
  await requireAdmin();
  const v = schema.parse(Object.fromEntries(["id", "name", "description", "image_url", "sort_order", "parent_id"].map((k) => [k, form.get(k) ?? ""])));
  const supabase = await createClient();
  const row = {
    name: v.name,
    description: v.description || null,
    image_url: v.image_url || null,
    sort_order: v.sort_order,
    parent_id: v.parent_id && v.parent_id !== v.id ? v.parent_id : null,
  };
  if (v.id) await supabase.from("categories").update(row).eq("id", v.id);
  else await supabase.from("categories").insert({ ...row, slug: slugify(v.name) });
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

export async function deleteCategory(form: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const supabase = await createClient();
  await supabase.from("categories").delete().eq("id", id);
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}
