"use server";
import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/supabase/public";
import Papa from "papaparse";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { productFormSchema, type ProductFormInput } from "@/lib/validation";

export type ActionResult = { ok: boolean; message: string; id?: string };

async function uniqueSlug(supabase: Awaited<ReturnType<typeof createClient>>, base: string, excludeId?: string) {
  const root = slugify(base) || "product";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    let q = supabase.from("products").select("id").eq("slug", candidate);
    if (excludeId) q = q.neq("id", excludeId);
    const { data } = await q.maybeSingle();
    if (!data) return candidate;
  }
  return `${root}-${Date.now()}`;
}

/** False until migration 0006 is run, so products can still be saved before that. */
async function hasLegalColumns(supabase: Awaited<ReturnType<typeof createClient>>): Promise<boolean> {
  const { error } = await supabase.from("products").select("country_of_origin").limit(1);
  return !error;
}

/** False until migration 0008 is run. */
async function hasGstColumns(supabase: Awaited<ReturnType<typeof createClient>>): Promise<boolean> {
  const { error } = await supabase.from("products").select("hsn_code").limit(1);
  return !error;
}

type Legal = Record<"country_of_origin" | "manufacturer" | "importer" | "net_quantity" | "best_before", string | null>;
const legalColumns = (values: Partial<Legal>, available: boolean): Partial<Legal> => (available ? values : {});

export async function saveProduct(id: string | null, input: ProductFormInput): Promise<ActionResult> {
  await requireAdmin();
  if (id && !z.uuid().safeParse(id).success) return { ok: false, message: "Invalid product." };
  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, message: `${issue.path.join(".") || "Form"}: ${issue.message}` };
  }
  const v = parsed.data;
  const supabase = await createClient();
  const slug = await uniqueSlug(supabase, v.slug || v.name, id ?? undefined);
  const variantStock = v.variants.reduce((s, x) => s + x.stock, 0);

  const row = {
    name: v.name,
    slug,
    description: v.description,
    category_id: v.categoryId,
    sku: v.sku,
    price_paise: Math.round(v.price * 100),
    mrp_paise: v.mrp,
    // With variants, the product's stock is the total of its variants.
    stock: v.variants.length ? variantStock : v.stock,
    weight_grams: v.weightGrams,
    is_active: v.isActive,
    is_featured: v.isFeatured,
    ...legalColumns({
      country_of_origin: v.countryOfOrigin,
      manufacturer: v.manufacturer,
      importer: v.importer,
      net_quantity: v.netQuantity,
      best_before: v.bestBefore,
    }, await hasLegalColumns(supabase)),
    ...((await hasGstColumns(supabase)) ? { hsn_code: v.hsnCode, gst_rate: v.gstRate } : {}),
  };

  let productId = id;
  if (id) {
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return { ok: false, message: friendly(error.message) };
  } else {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error || !data) return { ok: false, message: friendly(error?.message) };
    productId = data.id;
  }

  // Replace images with the list from the form.
  await supabase.from("product_images").delete().eq("product_id", productId!);
  if (v.images.length) {
    const { error } = await supabase.from("product_images").insert(
      v.images.map((img, i) => ({ product_id: productId, url: img.url, alt: img.alt || v.name, sort_order: i })),
    );
    if (error) return { ok: false, message: friendly(error.message), id: productId! };
  }

  // Update variants in place so past orders keep their links.
  const { data: existing } = await supabase.from("product_variants").select("id").eq("product_id", productId!);
  const keep = new Set(v.variants.map((x) => x.id).filter(Boolean));
  const toDelete = (existing ?? []).map((e) => e.id).filter((eid) => !keep.has(eid));
  if (toDelete.length) await supabase.from("product_variants").delete().in("id", toDelete);
  for (const [i, variant] of v.variants.entries()) {
    const vrow = {
      product_id: productId,
      name: variant.name,
      sku: variant.sku || null,
      price_paise: variant.price === "" ? null : Math.round(Number(variant.price) * 100),
      stock: variant.stock,
      sort_order: i,
    };
    const { error } = variant.id
      ? await supabase.from("product_variants").update(vrow).eq("id", variant.id).eq("product_id", productId!)
      : await supabase.from("product_variants").insert(vrow);
    if (error) return { ok: false, message: friendly(error.message), id: productId! };
  }

  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved.", id: productId! };
}

export async function setProductActive(id: string, active: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success || typeof active !== "boolean") return { ok: false, message: "Invalid product." };
  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ is_active: active }).eq("id", id);
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  return error ? { ok: false, message: error.message } : { ok: true, message: active ? "Product is visible." : "Product hidden." };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Invalid product." };
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  return error ? { ok: false, message: error.message } : { ok: true, message: "Product deleted." };
}

function friendly(message?: string) {
  if (!message) return "Could not save.";
  if (message.includes("products_sku_key")) return "Another product already uses this SKU.";
  if (message.includes("mrp_paise")) return "MRP must be equal to or more than the price.";
  return message;
}

// ---------------------------------------------------------------------
// CSV import
// ---------------------------------------------------------------------
const legalCsv = z.string().trim().max(300).optional();
const csvRowSchema = z.object({
  name: z.string().trim().min(1, "name is empty"),
  category: z.string().trim().default(""),
  description: z.string().default(""),
  price: z.coerce.number().min(1, "price must be at least 1"),
  mrp: z.string().trim().default(""),
  stock: z.coerce.number().int().min(0).default(0),
  weight_grams: z.coerce.number().int().min(1).default(500),
  sku: z.string().trim().default(""),
  image_urls: z.string().default(""),
  variants: z.string().default(""),
  active: z.string().trim().default("yes"),
  featured: z.string().trim().default("no"),
  country_of_origin: legalCsv,
  manufacturer: legalCsv,
  importer: legalCsv,
  net_quantity: legalCsv,
  best_before: legalCsv,
});

const yes = (s: string) => ["yes", "y", "true", "1"].includes(s.toLowerCase());

export async function importProductsCsv(csvText: string): Promise<{ ok: boolean; created: number; updated: number; errors: string[] }> {
  await requireAdmin();
  if (csvText.length > 2_000_000) return { ok: false, created: 0, updated: 0, errors: ["File is larger than 2 MB. Split it into smaller files."] };

  const parsed = Papa.parse<Record<string, string>>(csvText.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
  });
  if (parsed.data.length > 1000) return { ok: false, created: 0, updated: 0, errors: ["Please upload at most 1000 rows at a time."] };

  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("id, slug, name");
  const findCategory = (c: string) => {
    const k = c.toLowerCase();
    return categories?.find((x) => x.slug === slugify(c) || x.name.toLowerCase() === k)?.id ?? null;
  };

  const legalAvailable = await hasLegalColumns(supabase);
  let created = 0;
  let updated = 0;
  const errors: string[] = [];

  for (const [index, raw] of parsed.data.entries()) {
    const line = index + 2; // header is line 1
    const r = csvRowSchema.safeParse(raw);
    if (!r.success) {
      const issue = r.error.issues[0];
      const field = issue.path.join(".");
      errors.push(`Row ${line}: ${issue.message.startsWith(field) ? issue.message : `${field}: ${issue.message}`}`);
      continue;
    }
    const row = r.data;
    const categoryId = row.category ? findCategory(row.category) : null;
    if (row.category && !categoryId) {
      errors.push(`Row ${line}: category "${row.category}" not found. Add it under Categories first.`);
      continue;
    }

    // Variants: "Red:10|Blue:5" or "Small:10:499|Large:4:599" (name:stock:price)
    const variants = row.variants
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, i) => {
        const [name, stock, price] = s.split(":").map((x) => x.trim());
        return { name, stock: Math.max(0, parseInt(stock || "0", 10) || 0), price_paise: price ? Math.round(Number(price) * 100) || null : null, sort_order: i };
      })
      .filter((v) => v.name);

    const mrpPaise = row.mrp ? Math.round(Number(row.mrp) * 100) : null;
    const pricePaise = Math.round(row.price * 100);
    const product = {
      name: row.name,
      description: row.description,
      category_id: categoryId,
      sku: row.sku || null,
      price_paise: pricePaise,
      mrp_paise: mrpPaise && mrpPaise >= pricePaise ? mrpPaise : null,
      stock: variants.length ? variants.reduce((s, v) => s + v.stock, 0) : row.stock,
      weight_grams: row.weight_grams,
      is_active: yes(row.active),
      is_featured: yes(row.featured),
      // Only columns that are in the file, so older files do not wipe these details.
      ...legalColumns(
        Object.fromEntries(
          (["country_of_origin", "manufacturer", "importer", "net_quantity", "best_before"] as const)
            .filter((k) => row[k] !== undefined)
            .map((k) => [k, row[k] || null]),
        ),
        legalAvailable,
      ),
    };

    // Rows with a SKU that already exists update that product.
    let productId: string | null = null;
    if (product.sku) {
      const { data } = await supabase.from("products").select("id").eq("sku", product.sku).maybeSingle();
      productId = data?.id ?? null;
    }
    if (productId) {
      const { error } = await supabase.from("products").update(product).eq("id", productId);
      if (error) {
        errors.push(`Row ${line}: ${friendly(error.message)}`);
        continue;
      }
      updated++;
    } else {
      const slug = await uniqueSlug(supabase, row.name);
      const { data, error } = await supabase.from("products").insert({ ...product, slug }).select("id").single();
      if (error || !data) {
        errors.push(`Row ${line}: ${friendly(error?.message)}`);
        continue;
      }
      productId = data.id;
      created++;
    }

    const urls = row.image_urls.split("|").map((u) => u.trim()).filter((u) => /^https:\/\//.test(u)).slice(0, 12);
    if (urls.length) {
      await supabase.from("product_images").delete().eq("product_id", productId);
      await supabase.from("product_images").insert(urls.map((url, i) => ({ product_id: productId, url, alt: row.name, sort_order: i })));
    }
    if (variants.length) {
      await supabase.from("product_variants").delete().eq("product_id", productId);
      await supabase.from("product_variants").insert(variants.map((v) => ({ ...v, product_id: productId })));
    }
  }

  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  return { ok: errors.length === 0, created, updated, errors };
}
