"use client";
import { useActionState, useEffect, useRef } from "react";
import { sendReply, type ReplyState } from "../actions";

export function ReplyForm({ waId, windowOpen }: { waId: string; windowOpen: boolean }) {
  const [state, action, pending] = useActionState<ReplyState, FormData>(sendReply, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="card space-y-2 p-4">
      <input type="hidden" name="waId" value={waId} />
      <textarea name="text" rows={3} maxLength={4000} required placeholder="Type your reply..." className="input" />
      {!windowOpen && (
        <p className="text-xs text-amber-800">
          The customer last wrote more than 24 hours ago, so WhatsApp will probably refuse a normal reply. Ask them to message you again, or call them.
        </p>
      )}
      <div className="flex items-center gap-3">
        <button className="btn" disabled={pending}>{pending ? "Sending..." : "Send on WhatsApp"}</button>
        {state && <p className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>}
      </div>
    </form>
  );
}
