"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { signOut } from "@/app/login/actions";
import { HeartIcon, UserIcon } from "../icons";
import { Avatar } from "./avatar";
import { forgetAccount, useAccount, type Account } from "./use-account";

/**
 * Account icon. On computers a small cream card drops down on hover or click;
 * on phones the same card slides up from the bottom of the screen.
 */
export function AccountMenu() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the phone sheet is portalled, which needs the browser
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (root.current?.contains(t) || document.getElementById("account-sheet")?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Hover only on devices with a real mouse; a short pause stops it snapping shut.
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (min-width: 768px)").matches;
  const show = () => {
    if (!canHover()) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    if (!canHover()) return;
    closeTimer.current = setTimeout(() => setOpen(false), 150);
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

      {/* Computer: drop-down card */}
      <div data-open={open} inert={!open} className="account-pop absolute -right-3 top-full z-50 hidden w-72 pt-2 md:block">
        <Card account={account} close={close} />
      </div>

      {/* Phone: bottom sheet */}
      {mounted &&
        createPortal(
          <div data-open={open} inert={!open} className="account-sheet fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true" aria-label="My account">
            <button type="button" aria-label="Close" onClick={close} className="account-sheet-dim absolute inset-0 bg-brand-900/45" />
            <div id="account-sheet" className="account-sheet-panel absolute inset-x-0 bottom-0 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <Card account={account} close={close} sheet />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function Card({ account, close, sheet }: { account: Account; close: () => void; sheet?: boolean }) {
  return (
    <div className={`relative overflow-hidden border border-sand bg-[#fbf6f1] shadow-[0_24px_50px_-22px_rgba(74,28,39,0.55)] ${sheet ? "rounded-[1.75rem] pt-3" : "rounded-2xl"}`}>
      {/* Burgundy corner with the gold lattice, like a saree pallu peeking in */}
      <span aria-hidden className="pattern-jaali pointer-events-none absolute -top-px -right-px h-20 w-24 rounded-bl-[100%] bg-brand-700" style={{ backgroundSize: "26px 26px" }} />
      {sheet && <span aria-hidden className="relative mx-auto block h-1 w-10 rounded-full bg-stone-300" />}

      <div className="relative px-5 pt-5 pb-3">
        <div className="flex items-center gap-3 pr-16">
          {account ? (
            <Avatar url={account.avatarUrl} name={account.name} />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand text-brand-700">
              <UserIcon className="h-5 w-5" />
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-lg font-semibold text-brand-700">{account ? `Hi, ${account.name}` : "My Account"}</span>
            {!account && <span className="block text-xs text-muted">Welcome to Hi-Look</span>}
          </span>
        </div>
      </div>

      <ul className="relative px-5 pb-3 text-[15px] [&>li:last-child]:border-0">
        {account ? (
          <>
            <Row href="/account/profile" label="My Profile" icon={<UserIcon className="h-5 w-5" />} onClick={close} />
            <Row href="/account" label="My Orders" icon={<BoxIcon />} onClick={close} />
            <Row href="/wishlist" label="Wishlist" icon={<HeartIcon className="h-5 w-5" />} onClick={close} />
            {account.admin && <Row href="/admin" label="Admin" icon={<GridIcon />} onClick={close} />}
            <li>
              <form action={signOut} onSubmit={forgetAccount}>
                <button className="group flex w-full items-center gap-3.5 py-3 text-left transition hover:text-brand-700">
                  <PowerIcon />
                  <span className="flex-1">Log Out</span>
                  <Chevron />
                </button>
              </form>
            </li>
          </>
        ) : (
          <>
            <Row href="/login" label="Log in / Sign up" icon={<LoginIcon />} onClick={close} accent />
            <Row href="/account" label="My Orders" icon={<BoxIcon />} onClick={close} />
            <Row href="/wishlist" label="Wishlist" icon={<HeartIcon className="h-5 w-5" />} onClick={close} />
          </>
        )}
      </ul>
    </div>
  );
}

function Row({ href, label, icon, onClick, accent }: { href: string; label: string; icon: React.ReactNode; onClick: () => void; accent?: boolean }) {
  return (
    <li className="border-b border-sand/80">
      <Link href={href} onClick={onClick} className={`group flex items-center gap-3.5 py-3 transition hover:text-brand-700 ${accent ? "font-semibold text-brand-700" : "text-ink"}`}>
        <span className={accent ? "text-brand-600" : "text-ink/80 group-hover:text-brand-700"}>{icon}</span>
        <span className="flex-1">{label}</span>
        <Chevron />
      </Link>
    </li>
  );
}

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "h-5 w-5", "aria-hidden": true };

const Chevron = () => (
  <svg {...svg} className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand-700">
    <path d="m9 6 6 6-6 6" />
  </svg>
);
const LoginIcon = () => (
  <svg {...svg}>
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M4 12h11M11 8l4 4-4 4" />
  </svg>
);
const BoxIcon = () => (
  <svg {...svg}>
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5" />
  </svg>
);
const PowerIcon = () => (
  <svg {...svg} className="h-5 w-5 text-ink/80 group-hover:text-brand-700">
    <path d="M12 3v8M7.5 6.3a7 7 0 1 0 9 0" />
  </svg>
);
const GridIcon = () => (
  <svg {...svg}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);
