import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { deleteCategory, saveCategory } from "./actions";

export default async function CategoriesPage() {
  await requireAdmin();
  const all = await getCategories();
  const tree = buildCategoryTree(all);
  // Main categories first, each followed by its sub-categories.
  const categories = tree.flatMap((c) => [c, ...c.children]);
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Categories</h1>
      <p className="text-sm text-muted">
        Lower numbers show first. Choose a category under &quot;Inside&quot; to make a sub-category (it then shows in the navbar menu under
        it). Deleting a category keeps its products, without a category.
      </p>
      {[...categories, null].map((c) => (
        <form key={c?.id ?? "new"} action={saveCategory} className="card grid gap-2 p-4 sm:grid-cols-[1fr_1fr_2fr_2fr_80px_auto_auto] sm:items-end">
          <input type="hidden" name="id" value={c?.id ?? ""} />
          <label><span className="label">Name</span><input name="name" required defaultValue={c?.name} className="input" /></label>
          <label>
            <span className="label">Inside</span>
            <select name="parent_id" defaultValue={c?.parent_id ?? ""} className="input">
              <option value="">(Main category)</option>
              {tree.filter((t) => t.id !== c?.id).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </label>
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
