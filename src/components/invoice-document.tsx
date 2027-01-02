import { LogoStacked } from "@/components/logo";
import type { InvoiceData } from "@/lib/gst";

const money = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rs = (paise: number) => money.format(paise / 100);
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });

/** The printed GST invoice (CGST Rules, rule 46). Without a number it is only a preview. */
export function InvoiceDocument({ data, number, issuedAt, missing = [] }: { data: InvoiceData; number: string | null; issuedAt: string | null; missing?: string[] }) {
  const { seller, buyer, totals } = data;
  const th = "px-2 py-2 text-right font-semibold first:text-left";
  const td = "px-2 py-2.5 text-right align-top tabular-nums first:text-left";
  const unknown = (description: string) => missing.some((m) => description.startsWith(m));
  // Each tax gets its own column, with the rate under the amount.
  const taxes = data.interState
    ? [{ name: "IGST", key: "igstPaise", share: 1 } as const]
    : [{ name: "CGST", key: "cgstPaise", share: 0.5 } as const, { name: "SGST", key: "sgstPaise", share: 0.5 } as const];

  return (
    <article className="invoice mx-auto max-w-[820px] rounded-2xl bg-white p-6 text-[13px] leading-relaxed text-[#33242a] shadow-sm sm:p-10">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-[#702d3b] pb-6">
        <div className="flex items-start gap-5">
          <LogoStacked className="text-[#702d3b]" />
          <div>
            <p className="text-lg font-bold text-[#702d3b]">{seller.name}</p>
            <p>Proprietor: {seller.owner}</p>
            <p className="max-w-[270px]">{seller.address}, {seller.state}</p>
            <p className="font-semibold">GSTIN: {seller.gstin}</p>
            <p>{seller.phone}</p>
            <p>{seller.email}</p>
          </div>
        </div>
        <div className="sm:text-right">
          <p className="font-display text-3xl text-[#702d3b]">{number ? "Tax Invoice" : "Preview"}</p>
          <p>{number ? "Original for recipient" : "Not a tax invoice"}</p>
          <dl className="mt-3 grid grid-cols-[auto_auto] justify-start gap-x-4 text-left sm:justify-end">
            <dt className="text-[#7a656b]">Invoice number</dt><dd className="font-semibold">{number ?? "Given when created"}</dd>
            <dt className="text-[#7a656b]">Invoice date</dt><dd>{issuedAt ? day(issuedAt) : "Given when created"}</dd>
            <dt className="text-[#7a656b]">Order</dt><dd>#{data.orderNumber}</dd>
            <dt className="text-[#7a656b]">Order date</dt><dd>{day(data.orderDate)}</dd>
          </dl>
        </div>
      </header>

      <section className="grid gap-6 py-6 sm:grid-cols-2">
        <div>
          <h2 className="mb-1 font-semibold text-[#702d3b]">Bill to and deliver to</h2>
          <p className="font-semibold">{buyer.name}</p>
          {buyer.address.map((l) => <p key={l}>{l}</p>)}
          <p>Phone: {buyer.phone}</p>
        </div>
        <div className="sm:text-right">
          <p>Place of supply: <strong>{buyer.state}{buyer.stateCode && ` (${buyer.stateCode})`}</strong></p>
          <p>Payment: {data.payment === "cod" ? "Cash on delivery" : "Paid online"}</p>
          <p>Tax payable on reverse charge: No</p>
        </div>
      </section>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse">
          <thead className="bg-[#702d3b] text-white">
            <tr>
              <th className={th}>Item</th><th className={th}>HSN</th><th className={th}>Qty</th><th className={th}>Price</th>
              <th className={th}>Taxable value</th>{taxes.map((t) => <th key={t.key} className={th}>{t.name}</th>)}<th className={th}>Total</th>
            </tr>
          </thead>
          <tbody>
            {data.lines.map((l, i) => {
              const open = missing.length > 0 && (l.quantity === null || unknown(l.description));
              return (
                <tr key={i} className="border-b border-[#eadfd3]">
                  <td className={td}>{l.description}</td>
                  <td className={`${td} whitespace-nowrap`}>{l.hsn || (open && l.quantity !== null ? "To fill in" : "")}</td>
                  <td className={`${td} whitespace-nowrap`}>{l.quantity !== null && `${l.quantity} pcs`}</td>
                  <td className={td}>{l.unitPricePaise !== null && rs(l.unitPricePaise)}</td>
                  <td className={td}>{open ? "" : rs(l.taxablePaise)}</td>
                  {taxes.map((t) => (
                    <td key={t.key} className={`${td} whitespace-nowrap`}>
                      {open ? "To fill in" : <>{rs(l[t.key])}<span className="block text-[11px] text-[#7a656b]">{l.rate * t.share}%</span></>}
                    </td>
                  ))}
                  <td className={td}>{rs(l.totalPaise)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="flex flex-wrap items-end justify-between gap-8 pt-6">
        <div className="text-[#7a656b]">
          <p>All amounts are in rupees. Prices include GST.</p>
          <div className="mt-14 w-60 border-t border-[#33242a] pt-1 text-[#33242a]">
            <p>Authorised signatory</p>
            <p>For {seller.name}</p>
          </div>
        </div>
        <dl className="w-full max-w-[290px] space-y-1">
          {missing.length === 0 && (
            <>
              <div className="flex justify-between"><dt>Taxable value</dt><dd className="tabular-nums">{rs(totals.taxablePaise)}</dd></div>
              {taxes.map((t) => <div key={t.key} className="flex justify-between"><dt>{t.name}</dt><dd className="tabular-nums">{rs(totals[t.key])}</dd></div>)}
            </>
          )}
          <div className="flex justify-between border-t-2 border-[#702d3b] pt-2 text-lg font-bold text-[#702d3b]">
            <dt>Total</dt><dd className="tabular-nums">₹{rs(totals.totalPaise)}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
