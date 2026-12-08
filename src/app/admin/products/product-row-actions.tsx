"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteProduct, setProductActive } from "./actions";

export function ProductRowActions({ id, name, active }: { id: string; name: string; active: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-3 text-sm">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => { await setProductActive(id, !active); router.refresh(); })}
        className="text-brand-700 hover:underline"
      >
        {active ? "Hide" : "Show"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Delete "${name}" permanently?`)) return;
          start(async () => {
            const res = await deleteProduct(id);
            if (!res.ok) alert(res.message);
            router.refresh();
          });
        }}
        className="text-red-700 hover:underline"
      >
        Delete
      </button>
    </div>
  );
}
