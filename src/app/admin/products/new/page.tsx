import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await getCategories();
  return (
    <div>
      <h1 className="mb-4 font-display text-3xl">Add product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
