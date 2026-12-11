"use client";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, { step: "email", next } as LoginState);

  if (state.step === "email") {
    return (
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <label className="block">
          <span className="label">Email address</span>
          <input name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
        </label>
        {state.error && <p className="text-sm text-red-700">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? "Sending..." : "Send login code"}</button>
      </form>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="email" value={state.email ?? ""} />
      <p className="text-sm text-muted">
        We sent a code to <strong>{state.email}</strong>. It may take a minute. Check your spam folder too.
      </p>
      <label className="block">
        <span className="label">Login code</span>
        <input
          name="token"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          maxLength={10}
          className="input text-center text-lg tracking-widest"
        />
      </label>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.notice && !state.error && <p className="text-sm text-green-700">{state.notice}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Checking..." : "Log in"}</button>
      <div className="flex justify-between text-sm">
        <button name="intent" value="resend" formNoValidate disabled={pending} className="text-brand-700 hover:underline">
          Send a new code
        </button>
        <button name="intent" value="reset" formNoValidate disabled={pending} className="text-brand-700 hover:underline">
          Use a different email
        </button>
      </div>
    </form>
  );
}
