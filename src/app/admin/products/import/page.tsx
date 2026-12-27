import { requireAdmin } from "@/lib/auth";
import { ImportForm } from "./import-form";

export default async function ImportPage() {
  await requireAdmin();
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Upload products from a CSV file</h1>
      <div className="card space-y-2 p-5 text-sm">
        <p>
          Make a spreadsheet in Excel or Google Sheets, then save it as <strong>CSV</strong>.{" "}
          <a href="/sample-products.csv" download className="text-brand-700 underline">Download the sample file</a> to see the format.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li><strong>name</strong>, <strong>price</strong> are required. Prices are in rupees.</li>
          <li><strong>category</strong>: a category name such as Sarees or Jewellery.</li>
          <li><strong>sku</strong>: if a product with the same SKU exists, it is updated instead of added again.</li>
          <li><strong>image_urls</strong>: photo links starting with https, separated by |. You can also add photos later from the product page.</li>
          <li><strong>variants</strong>: options like <code>Red:10|Blue:5</code> (name:stock) or <code>Small:10:499|Large:4:599</code> (name:stock:price).</li>
          <li><strong>country_of_origin</strong>, <strong>net_quantity</strong>, <strong>manufacturer</strong>, <strong>importer</strong>, <strong>best_before</strong>: details from the packet, shown on the product page.</li>
          <li><strong>active</strong> and <strong>featured</strong>: yes or no.</li>
        </ul>
      </div>
      <ImportForm />
    </div>
  );
}
