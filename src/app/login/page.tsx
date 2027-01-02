import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoLockup } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { str } from "@/lib/params";
import { safeNext } from "@/lib/safe-next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

const PERKS = [
  { title: "Track every order", text: "Live delivery updates in one place." },
  { title: "Faster checkout", text: "Your address is remembered for next time." },
  { title: "Your own profile", text: "A username, photo and saved wishlist." },
];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNext(str(sp.next));
  if (await getUser()) redirect(next);
  const linkFailed = str(sp.error) === "link";

  return (
    <div className="mx-auto max-w-5xl py-6 sm:py-10">
      <div className="grid overflow-hidden rounded-[1.75rem] border border-sand bg-white/80 shadow-[0_30px_60px_-40px_rgba(74,28,39,0.6)] md:grid-cols-[1fr_1.1fr]">
        {/* Brand panel */}
        <aside className="pattern-craft relative hidden flex-col justify-between gap-10 bg-brand-800 p-10 text-cream md:flex">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-800/40 via-brand-800/80 to-brand-900" />
          <div className="relative">
            <LogoLockup tone="gold" size="lg" />
          </div>
          <div className="relative space-y-6">
            <h2 className="font-display text-4xl leading-tight">
              Crafted with love, <em className="accent text-gold-light">delivered</em> with care.
            </h2>
            <ul className="space-y-4">
              {PERKS.map((p) => (
                <li key={p.title} className="flex gap-3">
                  <span aria-hidden className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gold/60 text-xs text-gold-light">✓</span>
                  <span>
                    <span className="block font-semibold">{p.title}</span>
                    <span className="text-sm text-cream/70">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-cream/60">Secure one-time codes. We never ask for a password.</p>
        </aside>

        {/* Form */}
        <div className="p-6 sm:p-10">
          <div className="mb-6 flex justify-center md:hidden">
            <LogoLockup />
          </div>
          {linkFailed && (
            <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              That login link has expired or was already used. Enter your email to get a new code.
            </p>
          )}
          <div className="mx-auto max-w-sm">
            <LoginForm next={next} phoneEnabled={env.phoneLoginEnabled()} codeLength={env.loginCodeLength()} botCheckSiteKey={env.botCheckSiteKey()} />
          </div>
        </div>
      </div>
    </div>
  );
}
