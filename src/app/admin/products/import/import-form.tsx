"use client";
import { useState, useTransition } from "react";
import { importProductsCsv } from "../actions";

export function ImportForm() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Awaited<ReturnType<typeof importProductsCsv>> | null>(null);
  const [file, setFile] = useState<File | null>(null);

  return (
    <form
      className="card space-y-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!file) return;
        start(async () => setResult(await importProductsCsv(await file.text())));
      }}
    >
      <input type="file" accept=".csv,text/csv" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <button className="btn" disabled={pending || !file}>{pending ? "Uploading..." : "Upload"}</button>
      {result && (
        <div className={`rounded-lg p-3 text-sm ${result.errors.length ? "bg-amber-50" : "bg-green-50"}`}>
          <p className="font-medium">Added {result.created} and updated {result.updated} products.</p>
          {result.errors.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-red-700">
              {result.errors.slice(0, 50).map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
