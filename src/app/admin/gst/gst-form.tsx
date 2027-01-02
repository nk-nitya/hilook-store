"use client";
import { useActionState, useState } from "react";
import { saveGst } from "./actions";

export type GstRow = { id: string; name: string; isSub: boolean; products: number; hsn: string; rate: string };

export function GstForm({ rows: initial }: { rows: GstRow[] }) {
  const [state, action, pending] = useActionState(saveGst, null);
  // Kept here so a mistake in one box does not clear the others.
  const [rows, setRows] = useState(initial);
  const set = (id: string, key: "hsn" | "rate", value: string) => setRows((p) => p.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  return (
    <form action={action} className="space-y-4">
      <div className="card overflow-x-auto p-2">
        <table className="w-full min-w-[460px] text-sm">
          <thead className="text-left text-muted">
            <tr><th className="p-3">Category</th><th className="p-3">Products</th><th className="p-3">HSN code</th><th className="p-3">GST rate %</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-stone-200">
                <td className={`p-3 ${r.isSub ? "pl-8" : "font-semibold"}`}>
                  {r.name}
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name={`name-${r.id}`} value={r.name} />
                </td>
                <td className="p-3">{r.products || ""}</td>
                <td className="p-2"><input aria-label={`HSN code for ${r.name}`} name={`hsn-${r.id}`} value={r.hsn} onChange={(e) => set(r.id, "hsn", e.target.value)} inputMode="numeric" maxLength={8} className="input w-32" /></td>
                <td className="p-2"><input aria-label={`GST rate for ${r.name}`} name={`rate-${r.id}`} value={r.rate} onChange={(e) => set(r.id, "rate", e.target.value)} type="number" min="0" max="40" step="0.01" className="input w-24" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-4">
        <button className="btn" disabled={pending}>{pending ? "Saving..." : "Save"}</button>
        {state && <p className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>}
      </div>
    </form>
  );
}
