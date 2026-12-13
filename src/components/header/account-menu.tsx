"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/login/actions";
import { BagIcon, HeartIcon, UserIcon } from "../icons";
import { Mandala } from "../motion/mandala";
import { Avatar } from "./avatar";
import { forgetAccount, useAccount } from "./use-account";

/**
 * Account icon with a "jharokha" panel: an arched burgundy window with gold
 * jaali and a mandala, above a cream list of shortcuts. Opens on hover or tap.
 */
export function AccountMenu() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // A short grace period so the panel does not snap shut while the pointer travels to it.
  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  };
  const close = () => setOpen(false);

  return (
    <div ref={root} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={account ? "My account" : "Log in or sign up"}
        className={`relative grid h-10 w-10 place-items-center rounded-full transition hover:text-brand-700 ${open ? "bg-sand text-brand-700" : "hover:bg-sand"}`}
      >
        {account?.avatarUrl ? <Avatar url={account.avatarUrl} name={account.name} size="sm" /> : <UserIcon />}
        {account && <span className="absolute right-1.5 bottom-1.5 h-2.5 w-2.5 rounded-full border-2 border-cream bg-emerald-500" />}
      </button>

      <div
        data-open={open}
        className="account-panel absolute -right-2 top-full z-50 w-80 pt-2"
        inert={!open}
      >
        <div className="overflow-hidden rounded-t-[999px] rounded-b-[1.5rem] border border-gold/60 bg-cream shadow-[0_30px_60px_-25px_rgba(51,19,27,0.7)]">
          {/* Arched burgundy window */}
          <div className="pattern-jaali relative overflow-hidden rounded-t-[999px] bg-brand-800 px-6 pt-10 pb-6 text-center text-cream">
            <Mandala className="pointer-events-none absolute -top-24 left-1/2 w-64 -translate-x-1/2 text-gold/25 motion-safe:animate-spin-slow" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-brand-800/60 to-brand-900" />
            <div className="relative">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/70 bg-brand-900/60 p-1 text-gold-light shadow-[0_0_0_4px_rgba(197,164,119,0.15)]">
                {account ? (
                  <span className="block h-full w-full overflow-hidden rounded-full">
                    {account.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- plain img keeps image costs at zero
                      <img src={account.avatarUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center font-display text-2xl">{account.name[0]?.toUpperCase()}</span>
                    )}
                  </span>
                ) : (
                  <UserIcon className="h-7 w-7" />
                )}
              </span>
              <p className="mt-3 text-[10px] font-semibold tracking-[0.32em] text-gold-light/80 uppercase">Namaste</p>
              {account ? (
                <p className="mt-1 truncate font-display text-2xl">
                  <em className="accent text-gold-light">{account.name}</em>
                </p>
              ) : (
                <>
                  <p className="mt-1 font-display text-2xl leading-tight">
                    Welcome to <em className="accent text-gold-light">Hi-Look</em>
                  </p>
                  <p className="mt-1.5 text-xs text-cream/70">Track orders, save favourites and check out faster.</p>
                  <Link
                    href="/login"
                    onClick={close}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-b from-gold-light to-gold px-5 py-2.5 text-sm font-semibold tracking-wide text-brand-900 shadow-[0_10px_20px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 hover:brightness-105"
                  >
                    Log in or sign up
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Gold rule with a small diamond, like a border on a saree */}
          <div aria-hidden className="flex items-center gap-2 px-6 py-1">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
          </div>

          <nav className="grid grid-cols-2 gap-1.5 px-3 pb-3 pt-1">
            {account && <Tile href="/account/profile" label="My profile" icon={<UserIcon className="h-5 w-5" />} onClick={close} />}
            <Tile href="/account" label="My orders" icon={<BagIcon className="h-5 w-5" />} onClick={close} />
            <Tile href="/wishlist" label="Wishlist" icon={<HeartIcon className="h-5 w-5" />} onClick={close} />
            {!account && <Tile href="/policies/contact" label="Help" icon={<HelpIcon />} onClick={close} />}
            {account?.admin && <Tile href="/admin" label="Admin" icon={<GridIcon />} onClick={close} strong />}
          </nav>

          {account && (
            <form action={signOut} onSubmit={forgetAccount} className="border-t border-sand px-3 py-2">
              <button className="w-full rounded-full py-2 text-sm text-muted transition hover:bg-sand/60 hover:text-brand-700">Log out</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Tile({ href, label, icon, onClick, strong }: { href: string; label: string; icon: React.ReactNode; onClick: () => void; strong?: boolean }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group flex items-center gap-2.5 whitespace-nowrap rounded-xl border border-transparent px-3 py-2.5 text-sm transition hover:border-gold/50 hover:bg-white ${strong ? "font-semibold text-brand-700" : "text-ink"}`}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand/70 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-gold-light">
        {icon}
      </span>
      {label}
    </Link>
  );
}

const HelpIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01" strokeLinecap="round" />
  </svg>
);

const GridIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5" aria-hidden>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);
