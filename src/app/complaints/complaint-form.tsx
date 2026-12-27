"use client";
import { useActionState } from "react";
import { formatDate } from "@/lib/format";
import { COMPLAINT_TOPICS } from "@/lib/validation";
import { sendComplaint, type ComplaintState } from "./actions";

export function ComplaintForm({ topic, orderNumber }: { topic: string; orderNumber: string }) {
  const [state, action, pending] = useActionState(sendComplaint, { values: { topic, orderNumber } } as ComplaintState);

  if (state.saved) {
    const s = state.saved;
    const rows = [["Number", s.number], ["Sent", formatDate(s.date)], ["About", s.topic], ["Order", s.orderNumber], ["Name", s.name], ["Email", s.email]].filter(([, v]) => v);
    return (
      <section className="card space-y-4 p-5 sm:p-6" role="status">
        <h2 className="font-display text-2xl">We have your message. Your number is {s.number}.</h2>
        <p className="text-sm text-muted">This is your copy. Please print it or take a screenshot.</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words">{v}</dd></div>
          ))}
        </dl>
        <p className="border-t border-sand pt-4 text-sm break-words whitespace-pre-wrap">{s.message}</p>
        <button type="button" onClick={() => window.print()} className="btn-outline">Print or save</button>
      </section>
    );
  }

  const v = state.values ?? {};
  return (
    // The key refills the boxes after an error, because React empties a form once it is sent.
    <form key={JSON.stringify(v)} action={action} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <label className="block sm:col-span-2">
        <span className="label">What is this about?</span>
        <select name="topic" required defaultValue={v.topic ?? ""} className="input py-2.5">
          <option value="">Choose...</option>
          {Object.entries(COMPLAINT_TOPICS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Your name</span>
        <input name="name" required maxLength={100} autoComplete="name" defaultValue={v.name} className="input py-2.5" />
      </label>
      <label className="block">
        <span className="label">Email</span>
        <input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v.email} className="input py-2.5" />
      </label>
      <label className="block">
        <span className="label">Phone <span className="font-normal text-muted">(optional)</span></span>
        <input name="phone" type="tel" maxLength={20} autoComplete="tel" defaultValue={v.phone} className="input py-2.5" />
      </label>
      <label className="block">
        <span className="label">Order number <span className="font-normal text-muted">(optional)</span></span>
        <input name="orderNumber" maxLength={20} placeholder="HL1001" defaultValue={v.orderNumber} className="input py-2.5" />
      </label>
      <label className="block sm:col-span-2">
        <span className="label">What happened?</span>
        <textarea name="message" required minLength={10} maxLength={4000} rows={6} defaultValue={v.message} className="input" />
        <span className="mt-1 block text-xs text-muted">Please don&apos;t include card numbers, UPI PINs or login codes.</span>
      </label>
      <div className="hidden" aria-hidden>
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700 sm:col-span-2">{state.error}</p>}
      <button className="btn w-fit px-8 py-3.5 sm:col-span-2" disabled={pending}>{pending ? "Sending..." : "Send"}</button>
    </form>
  );
}
