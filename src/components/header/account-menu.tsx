"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/login/actions";
import { UserIcon } from "../icons";
import { Avatar } from "./avatar";
import { forgetAccount, useAccount } from "./use-account";

/** Login / sign-up icon. Shows a small menu on hover or tap. */
export function AccountMenu() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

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

  const item = "block rounded-lg px-3 py-2 text-sm hover:bg-cream hover:text-brand-700";

  return (
    <div ref={root} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={account ? "My account" : "Log in or sign up"}
        title={account ? "My account" : "Log in / Sign up"}
        className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-sand hover:text-brand-700"
      >
        {account?.avatarUrl ? <Avatar url={account.avatarUrl} name={account.name} size="sm" /> : <UserIcon />}
        {account && <span className="absolute right-1.5 bottom-1.5 h-2.5 w-2.5 rounded-full border-2 border-cream bg-emerald-500" />}
      </button>
      <div hidden={!open} className="absolute right-0 top-full z-50 w-64 pt-2">
        <div className="card p-2 shadow-xl">
          {account ? (
            <>
              <Link href="/account/profile" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-cream" onClick={() => setOpen(false)}>
                <Avatar url={account.avatarUrl} name={account.name} />
                <span className="min-w-0">
                  <span className="block text-xs text-muted">Signed in as</span>
                  <span className="block truncate font-semibold">{account.name}</span>
                </span>
              </Link>
              <Link href="/account/profile" className={item} onClick={() => setOpen(false)}>My profile</Link>
              <Link href="/account" className={item} onClick={() => setOpen(false)}>My orders</Link>
              <Link href="/wishlist" className={item} onClick={() => setOpen(false)}>My wishlist</Link>
              {account.admin && <Link href="/admin" className={`${item} font-semibold text-brand-700`} onClick={() => setOpen(false)}>Admin dashboard</Link>}
              <form action={signOut} onSubmit={forgetAccount} className="mt-1 border-t border-stone-200 pt-1">
                <button className={`${item} w-full text-left`}>Log out</button>
              </form>
            </>
          ) : (
            <>
              <p className="px-3 pt-2 font-semibold">Welcome to Hi-Look</p>
              <p className="px-3 pb-3 text-xs text-muted">Log in to track orders and check out faster.</p>
              <Link href="/login" className="btn w-full" onClick={() => setOpen(false)}>Log in / Sign up</Link>
              <div className="mt-2 border-t border-stone-200 pt-1">
                <Link href="/account" className={item} onClick={() => setOpen(false)}>My orders</Link>
                <Link href="/wishlist" className={item} onClick={() => setOpen(false)}>My wishlist</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
