import Form from "next/form";
import type { Category } from "@/lib/types";

/** A GET form: works without JavaScript, and with it changes page without a reload. */
export function Filters({
  action,
  categories,
  values,
}: {
  action: string;
  categories?: Category[];
  values: { q?: string; category?: string; min?: string; max?: string; sort?: string; instock?: string };
}) {
  return (
    <Form action={action} className="card mb-6 grid grid-cols-2 gap-3 p-4 sm:grid-cols-6 sm:items-end">
      {categories && (
        <>
          <div className="col-span-2">
            <label className="label" htmlFor="q">Search</label>
            <input id="q" name="q" defaultValue={values.q} className="input" placeholder="What are you looking for?" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="label" htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={values.category ?? ""} className="input">
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
        </>
      )}
      <div>
        <label className="label" htmlFor="min">Min ₹</label>
        <input id="min" name="min" type="number" min={0} defaultValue={values.min} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="max">Max ₹</label>
        <input id="max" name="max" type="number" min={0} defaultValue={values.max} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="sort">Sort</label>
        <select id="sort" name="sort" defaultValue={values.sort ?? "new"} className="input">
          <option value="new">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="instock" value="1" defaultChecked={values.instock === "1"} /> In stock only
      </label>
      <button className="btn col-span-2 sm:col-span-1">Apply</button>
    </Form>
  );
}
