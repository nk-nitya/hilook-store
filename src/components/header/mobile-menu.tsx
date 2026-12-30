"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { signOut } from "@/app/login/actions";
import type { CategoryNode } from "@/lib/types";
import { ChevronDown, CloseIcon, MenuIcon } from "../icons";
import { SoonLabel } from "../prebook";
import { LogoLockup } from "../logo";
import { Avatar } from "./avatar";
import { HomeLink } from "./home-link";
import { forgetAccount, useAccount } from "./use-account";

/** Slide-in menu for phones and tablets. */
export function MobileMenu({ tree, soon }: { tree: CategoryNode[]; soon: CategoryNode[] }) {
  const account = useAccount();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const row = "block px-5 py-3 text-[15px] font-medium hover:bg-cream";

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="-ml-2 grid h-10 w-10 place-items-center rounded-full hover:bg-sand">
        <MenuIcon />
      </button>
      {open &&
        createPortal(
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" onClick={close} className="absolute inset-0 bg-ink/40" />
          <nav className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3">
              <LogoLockup />
              <button type="button" onClick={close} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand">
                <CloseIcon />
              </button>
            </div>
            <div className="bg-cream px-5 py-4">
              {account ? (
                <Link href="/account/profile" onClick={close} className="flex items-center gap-3 text-sm">
                  <Avatar url={account.avatarUrl} name={account.name} />
                  <span>Hello, <b>{account.name}</b><span className="block text-xs text-brand-700">View profile</span></span>
                </Link>
              ) : (
                <Link href="/login" onClick={close} className="btn w-full">Log in / Sign up</Link>
              )}
            </div>
            <HomeLink className={row} onNavigate={close}>Home</HomeLink>
            <p className="eyebrow px-5 pt-4 pb-1">Categories</p>
            {tree.map((c) => (
              <details key={c.id} className="group border-b border-stone-100">
                <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3 text-[15px] font-medium">
                  {c.name}
                  <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
                </summary>
                <div className="pb-2">
                  <Link href={`/category/${c.slug}`} onClick={close} className="block px-8 py-2 text-sm font-semibold text-brand-700">Shop all {c.name}</Link>
                  {c.children.map((s) => (
                    <Link key={s.id} href={`/category/${s.slug}`} onClick={close} className="block px-8 py-2 text-sm text-muted hover:text-brand-700">{s.name}</Link>
                  ))}
                </div>
              </details>
            ))}
            {soon.map((c) => (
              <Link key={c.id} href={`/category/${c.slug}`} onClick={close} className="flex items-center justify-between border-b border-stone-100 px-5 py-3 text-[15px] font-medium text-muted hover:bg-cream">
                {c.name}
                <SoonLabel />
              </Link>
            ))}
            <Link href="/about" onClick={close} className={row}>About us</Link>
            <Link href="/wishlist" onClick={close} className={row}>My wishlist</Link>
            <Link href="/account" onClick={close} className={row}>My orders</Link>
            {account && <Link href="/account/profile" onClick={close} className={row}>My profile</Link>}
            <Link href="/faq" onClick={close} className={row}>FAQs</Link>
            {account?.admin && <Link href="/admin" onClick={close} className={`${row} text-brand-700`}>Admin dashboard</Link>}
            {account && (
              <form action={signOut} onSubmit={forgetAccount}>
                <button className={`${row} w-full text-left text-muted`}>Log out</button>
              </form>
            )}
          </nav>
        </div>,
          document.body,
        )}
    </div>
  );
}
