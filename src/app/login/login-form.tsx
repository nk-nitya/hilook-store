"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { BotCheck, type BotCheckState } from "@/components/bot-check";
import { UsernameField } from "@/components/username-field";
import { login, type LoginMethod, type LoginState } from "./actions";
import { OtpInput } from "./otp-input";

export function LoginForm({ next, phoneEnabled, codeLength, botCheckSiteKey }: { next: string; phoneEnabled: boolean; codeLength: number; botCheckSiteKey: string }) {
  const [state, action, pending] = useActionState(login, { step: "start", method: "email", next } as LoginState);
  // The tab the shopper picked before sending a code.
  const [tab, setTab] = useState<LoginMethod>(state.method);
  const method: LoginMethod = state.step === "start" ? tab : state.method;

  const [bot, setBot] = useState<BotCheckState>("checking");
  // A blocked or failed check must not lock people out of the button: Supabase has the last word.
  const waiting = botCheckSiteKey !== "" && bot === "checking";
  const botCheck = botCheckSiteKey && <BotCheck siteKey={botCheckSiteKey} round={state} onState={setBot} />;

  const hidden = (
    <>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="method" value={method} />
    </>
  );

  if (state.step === "profile") {
    return (
      <form action={action} className="space-y-5">
        {hidden}
        <input type="hidden" name="intent" value="profile" />
        <Heading title="Make it" accent="yours" sub="Pick a username for your Hi-Look profile. You can change it later." />
        <UsernameField defaultValue={state.suggestion ?? ""} />
        <label className="block">
          <span className="label">Your name <span className="font-normal text-muted">(optional)</span></span>
          <input name="fullName" defaultValue={state.fullName ?? ""} autoComplete="name" maxLength={100} className="input py-2.5" />
        </label>
        {state.needsEmail && (
          <label className="block">
            <span className="label">Email for order updates <span className="font-normal text-muted">(optional)</span></span>
            <input name="contactEmail" type="email" autoComplete="email" className="input py-2.5" placeholder="you@example.com" />
          </label>
        )}
        <Message state={state} />
        <button className="btn w-full py-3.5 text-base" disabled={pending}>{pending ? "Saving..." : "Continue"}</button>
      </form>
    );
  }

  if (state.step === "code") {
    const where = method === "phone" ? `+91 ${state.phone?.replace(/(\d{5})(\d{5})/, "$1 $2")}` : state.email;
    return (
      <form action={action} className="space-y-5">
        {hidden}
        <input type="hidden" name="email" value={state.email ?? ""} />
        <input type="hidden" name="phone" value={state.phone ?? ""} />
        <Heading
          title="Check your"
          accent={method === "phone" ? "phone" : "inbox"}
          sub={
            <>
              We sent a {method === "phone" ? 6 : codeLength}-digit code to <strong className="text-ink">{where}</strong>.{" "}
              {method === "phone" ? "It arrives on WhatsApp or SMS." : "It may take a minute. Check spam too."}
            </>
          }
        />
        <OtpInput key={state.notice ?? "code"} length={method === "phone" ? 6 : codeLength} disabled={pending} />
        <Message state={state} />
        <button className="btn w-full py-3.5 text-base" disabled={pending}>{pending ? "Checking..." : "Verify and continue"}</button>
        {botCheck}
        <div className="flex items-center justify-between text-sm">
          <button name="intent" value="resend" formNoValidate disabled={pending || waiting} className="link-draw pb-0.5 text-brand-700">
            Send a new code
          </button>
          <button name="intent" value="reset" formNoValidate disabled={pending} className="link-draw pb-0.5 text-brand-700">
            {method === "phone" ? "Change number" : "Change email"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form action={action} className="space-y-5">
      {hidden}
      <Heading title="Welcome" accent="back" sub="Log in or create an account in seconds. No password needed." />

      <div role="tablist" aria-label="Log in with" className="grid grid-cols-2 rounded-full border border-sand bg-cream p-1 text-sm font-semibold">
        {(["email", "phone"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={tab === m}
            onClick={() => setTab(m)}
            className={`rounded-full px-4 py-2 transition ${tab === m ? "bg-white text-brand-700 shadow-[0_6px_14px_-8px_rgba(74,28,39,0.5)]" : "text-muted hover:text-brand-700"}`}
          >
            {m === "email" ? "Email" : "Mobile number"}
          </button>
        ))}
      </div>

      {tab === "email" ? (
        <label className="block">
          <span className="label">Email address</span>
          <input
            key="email"
            name="email"
            type="email"
            required
            autoFocus
            defaultValue={state.email ?? ""}
            autoComplete="email"
            className="input py-3 text-base"
            placeholder="you@example.com"
          />
        </label>
      ) : phoneEnabled ? (
        <label className="block">
          <span className="label">Mobile number</span>
          <span className="flex overflow-hidden rounded-lg border border-stone-300 bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
            <span className="grid place-items-center border-r border-sand bg-cream px-3 text-sm font-semibold text-brand-800">+91</span>
            <input
              key="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              required
              autoFocus
              defaultValue={state.phone ?? ""}
              autoComplete="tel-national"
              maxLength={14}
              className="w-full px-3 py-3 text-base outline-none"
              placeholder="98765 43210"
            />
          </span>
        </label>
      ) : (
        <p className="rounded-xl border border-dashed border-gold bg-cream p-4 text-sm text-muted">
          Login with your mobile number is coming soon. Please use your email for now.
        </p>
      )}

      {botCheck}
      <Message state={state} />
      <button className="btn w-full py-3.5 text-base" disabled={pending || waiting || (tab === "phone" && !phoneEnabled)}>
        {pending ? "Sending..." : "Send login code"}
      </button>
      <p className="text-center text-xs text-muted">
        By continuing you confirm you are 18 or older and agree to our{" "}
        <Link href="/policies/terms" className="underline hover:text-brand-700">terms</Link> and{" "}
        <Link href="/policies/privacy" className="underline hover:text-brand-700">privacy policy</Link>.
      </p>
    </form>
  );
}

function Heading({ title, accent, sub }: { title: string; accent: string; sub: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-3xl">
        {title} <em className="accent text-brand-600">{accent}</em>
      </h1>
      <p className="mt-1 text-sm text-muted">{sub}</p>
    </div>
  );
}

function Message({ state }: { state: LoginState }) {
  if (state.error) return <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{state.error}</p>;
  if (state.notice) return <p className="rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-800">{state.notice}</p>;
  return null;
}
