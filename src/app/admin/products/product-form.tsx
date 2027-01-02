"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ProductImage } from "@/components/product-image";
import { buildCategoryTree } from "@/lib/category-tree";
import { createClient } from "@/lib/supabase/client";
import type { Category, ProductFull } from "@/lib/types";
import { deleteProduct, saveProduct } from "./actions";

type VariantRow = { id: string; name: string; sku: string; price: string; stock: string };
type ImageRow = { url: string; alt: string | null };

const rupees = (paise: number | null | undefined) => (paise == null ? "" : String(paise / 100));

/** Shrinks photos to at most 1600px wide WebP before upload, to save storage. */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/webp", 0.85),
  );
}

const LEGAL_FIELDS = [
  { key: "countryOfOrigin", label: "Country of origin", placeholder: "India" },
  { key: "netQuantity", label: "Net quantity", placeholder: "1 piece, or 30 ml" },
  { key: "manufacturer", label: "Maker or packer (name and address)", placeholder: "" },
  { key: "importer", label: "Importer (name and address, if imported)", placeholder: "" },
  { key: "bestBefore", label: "Best before or expiry", placeholder: "24 months from manufacture" },
] as const;

export function ProductForm({ product, categories }: { product?: ProductFull; categories: Category[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const [f, setF] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    categoryId: product?.category_id ?? "",
    sku: product?.sku ?? "",
    price: rupees(product?.price_paise),
    mrp: rupees(product?.mrp_paise),
    stock: String(product?.stock ?? 1),
    weightGrams: String(product?.weight_grams ?? 500),
    isActive: product?.is_active ?? true,
    isFeatured: product?.is_featured ?? false,
    countryOfOrigin: product?.country_of_origin ?? "",
    manufacturer: product?.manufacturer ?? "",
    importer: product?.importer ?? "",
    netQuantity: product?.net_quantity ?? "",
    bestBefore: product?.best_before ?? "",
    hsnCode: product?.hsn_code ?? "",
    gstRate: product?.gst_rate == null ? "" : String(product.gst_rate),
  });
  const [images, setImages] = useState<ImageRow[]>(product?.product_images.map((i) => ({ url: i.url, alt: i.alt })) ?? []);
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.product_variants.map((v) => ({ id: v.id, name: v.name, sku: v.sku ?? "", price: rupees(v.price_paise), stock: String(v.stock) })) ?? [],
  );

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setMessage(null);
    const supabase = createClient();
    try {
      for (const file of Array.from(files).slice(0, 12 - images.length)) {
        const blob = await compress(file);
        const path = `${crypto.randomUUID()}.webp`;
        const { error } = await supabase.storage.from("product-images").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (error) throw error;
        const { data } = supabase.storage.from("product-images").getPublicUrl(path);
        setImages((prev) => [...prev, { url: data.publicUrl, alt: null }]);
      }
    } catch (e) {
      setMessage({ ok: false, text: `Upload failed: ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setUploading(false);
    }
  }

  function move(i: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    start(async () => {
      const res = await saveProduct(product?.id ?? null, {
        ...f,
        images,
        variants: variants.map((v) => ({ id: v.id, name: v.name, sku: v.sku, price: v.price, stock: v.stock })),
      });
      if (res.ok && res.id) {
        router.replace(`/admin/products/${res.id}?saved=${Date.now()}`);
        router.refresh();
      } else setMessage({ ok: false, text: res.message });
    });
  }

  function remove() {
    if (!product || !confirm(`Delete "${product.name}" permanently? Past orders keep their details.`)) return;
    start(async () => {
      const res = await deleteProduct(product.id);
      if (res.ok) router.push("/admin/products");
      else setMessage({ ok: false, text: res.message });
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="label">Product name *</span>
          <input required value={f.name} onChange={set("name")} className="input" />
        </label>
        <label className="sm:col-span-2">
          <span className="label">Description</span>
          <textarea rows={5} value={f.description} onChange={set("description")} className="input" />
        </label>
        <label>
          <span className="label">Category</span>
          <select value={f.categoryId} onChange={set("categoryId")} className="input">
            <option value="">None</option>
            {buildCategoryTree(categories).map((c) => (
              <optgroup key={c.id} label={c.name}>
                <option value={c.id}>{c.name} (main)</option>
                {c.children.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          <span className="label">SKU (your product code, optional)</span>
          <input value={f.sku} onChange={set("sku")} className="input" />
        </label>
        <label>
          <span className="label">Selling price ₹ *</span>
          <input required type="number" min="1" step="0.01" value={f.price} onChange={set("price")} className="input" />
        </label>
        <label>
          <span className="label">MRP ₹ (shows a strike-through price, optional)</span>
          <input type="number" min="0" step="0.01" value={f.mrp} onChange={set("mrp")} className="input" />
        </label>
        <label>
          <span className="label">Stock {variants.length > 0 && "(set per option below)"}</span>
          <input type="number" min="0" value={f.stock} onChange={set("stock")} className="input" disabled={variants.length > 0} />
        </label>
        <label>
          <span className="label">Packed weight in grams (for shipping)</span>
          <input required type="number" min="1" value={f.weightGrams} onChange={set("weightGrams")} className="input" />
        </label>
        <label className="sm:col-span-2">
          <span className="label">Web address (leave empty to create from the name)</span>
          <input value={f.slug} onChange={set("slug")} className="input" placeholder="e.g. red-silk-saree" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.isActive} onChange={set("isActive")} /> Visible in the shop
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.isFeatured} onChange={set("isFeatured")} /> Show in Our favourites on the home page
        </label>
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <h2 className="font-semibold">Legal details</h2>
          <p className="text-sm text-muted">Shown on the product page. Copy them from the packet. Fill in expiry only if the product has one; the importer is only for goods made abroad.</p>
        </div>
        {LEGAL_FIELDS.map(({ key, label, placeholder }) => (
          <label key={key}>
            <span className="label">{label}</span>
            <input value={f[key]} onChange={set(key)} maxLength={300} placeholder={placeholder} className="input" />
          </label>
        ))}
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <h2 className="font-semibold">GST</h2>
          <p className="text-sm text-muted">Leave both empty to use the category&apos;s HSN code and rate from Admin &gt; GST. Fill them in only if this product is different.</p>
        </div>
        <label>
          <span className="label">HSN code</span>
          <input value={f.hsnCode} onChange={set("hsnCode")} inputMode="numeric" maxLength={8} className="input" />
        </label>
        <label>
          <span className="label">GST rate %</span>
          <input type="number" min="0" max="40" step="0.01" value={f.gstRate} onChange={set("gstRate")} className="input" />
        </label>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Photos</h2>
        <p className="text-sm text-muted">The first photo is the main one. Photos are resized automatically.</p>
        <div className="flex flex-wrap gap-3">
          {images.map((img, i) => (
            <div key={img.url} className="w-28 space-y-1">
              <ProductImage src={img.url} alt="" className="h-28 w-28 rounded-lg" />
              <div className="flex justify-between text-xs">
                <button type="button" onClick={() => move(i, -1)} aria-label="Move left">◀</button>
                <button type="button" onClick={() => setImages((p) => p.filter((_, j) => j !== i))} className="text-red-700">Remove</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move right">▶</button>
              </div>
            </div>
          ))}
        </div>
        <label className="btn-outline cursor-pointer">
          {uploading ? "Uploading..." : "Add photos"}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={uploading} onChange={(e) => upload(e.target.files)} />
        </label>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold">Options (colour, size...)</h2>
        <p className="text-sm text-muted">Optional. Leave price empty to use the main price.</p>
        {variants.map((v, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            {(["name", "sku", "price", "stock"] as const).map((k) => (
              <input
                key={k}
                aria-label={k}
                placeholder={{ name: "Option name, e.g. Red", sku: "SKU", price: "Price ₹", stock: "Stock" }[k]}
                type={k === "price" || k === "stock" ? "number" : "text"}
                required={k === "name" || k === "stock"}
                value={v[k]}
                onChange={(e) => setVariants((prev) => prev.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))}
                className="input"
              />
            ))}
            <button type="button" onClick={() => setVariants((p) => p.filter((_, j) => j !== i))} className="text-sm text-red-700">
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn-outline" onClick={() => setVariants((p) => [...p, { id: "", name: "", sku: "", price: "", stock: "0" }])}>
          Add option
        </button>
      </section>

      {message && <p className={`rounded-lg p-3 text-sm ${message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>{message.text}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={pending || uploading}>{pending ? "Saving..." : "Save product"}</button>
        {product && (
          <>
            <a href={`/product/${product.slug}`} target="_blank" className="btn-outline">View in shop</a>
            <button type="button" onClick={remove} className="btn-danger ml-auto" disabled={pending}>Delete</button>
          </>
        )}
      </div>
    </form>
  );
}
