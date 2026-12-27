"use client";
import { useActionState } from "react";
import { deleteAccount, type DeleteState } from "./actions";

export function DeleteForm() {
  const [state, action, pending] = useActionState(deleteAccount, {} as DeleteState);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="label">Type DELETE to confirm</span>
        <input name="confirm" required autoComplete="off" className="input py-2.5" />
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-red-700">{state.error}</p>}
      <button className="btn-danger" disabled={pending}>{pending ? "Deleting..." : "Delete my account"}</button>
    </form>
  );
}
