import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { deleteCategory, saveCategory } from "./actions";

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await getCategories();
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">Categories</h1>
      <p className="text-sm text-muted">Lower numbers show first. Deleting a category keeps its products, without a category.</p>
      {[...categories, null].map((c) => (
        <form key={c?.id ?? "new"} action={saveCategory} className="card grid gap-2 p-4 sm:grid-cols-[1fr_2fr_2fr_80px_auto_auto] sm:items-end">
          <input type="hidden" name="id" value={c?.id ?? ""} />
          <label><span className="label">Name</span><input name="name" required defaultValue={c?.name} className="input" /></label>
          <label><span className="label">Description</span><input name="description" defaultValue={c?.description ?? ""} className="input" /></label>
          <label><span className="label">Image link</span><input name="image_url" defaultValue={c?.image_url ?? ""} className="input" /></label>
          <label><span className="label">Order</span><input name="sort_order" type="number" defaultValue={c?.sort_order ?? categories.length} className="input" /></label>
          <button className="btn">{c ? "Save" : "Add"}</button>
          {c && <button formAction={deleteCategory} className="btn-danger">Delete</button>}
        </form>
      ))}
    </div>
  );
}
