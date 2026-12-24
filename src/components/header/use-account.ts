"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Account = { name: string; avatarUrl: string | null; admin: boolean } | null;

type CachedProfile = { username: string | null; full_name: string | null; avatar_url: string | null };

// Remembered across page changes so the header never flickers back to "logged out".
let last: Account = null;

/**
 * Who is logged in, read in the browser from the login cookie. The header used
 * to ask Supabase on the server for every page, which made every page slow and
 * uncacheable. This is only for showing the menu: private pages and admin
 * actions still check the login on the server.
 */
/** Call when logging out, so the menus switch at once. */
export function forgetAccount() {
  last = null;
  clearCache();
  window.dispatchEvent(new Event("hl-account"));
}

/** Call after the profile changes (username, photo), so the menus show the new details. */
export function refreshAccount() {
  clearCache();
  window.dispatchEvent(new Event("hl-account-refresh"));
}

function clearCache() {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith("hl-admin:") || k.startsWith("hl-profile:"))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch {}
}

function nameFor(email: string | undefined, phone: string | undefined, p: CachedProfile | null): string {
  if (p?.username) return p.username;
  if (p?.full_name) return p.full_name.split(" ")[0];
  if (email) return email.split("@")[0];
  if (phone) return `+${phone}`;
  return "there";
}

export function useAccount(): Account {
  const pathname = usePathname();
  const [account, setAccount] = useState<Account>(last);

  useEffect(() => {
    let alive = true;
    const supabase = createClient();
    const load = async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      let next: Account = null;
      if (user) {
        const key = `hl-admin:${user.id}`;
        let admin = sessionStorage.getItem(key);
        if (admin === null) {
          // An admin still sees the link before typing the second code; /admin asks for it.
          const { data: status, error } = await supabase.rpc("admin_status");
          const isAdmin = error ? (await supabase.rpc("is_admin")).data === true : status !== "none";
          admin = isAdmin ? "1" : "0";
          sessionStorage.setItem(key, admin);
        }
        const pkey = `hl-profile:${user.id}`;
        let profile: CachedProfile | null = null;
        const cached = sessionStorage.getItem(pkey);
        if (cached) profile = JSON.parse(cached) as CachedProfile;
        else {
          const { data: row } = await supabase.from("profiles").select("username, full_name, avatar_url").eq("id", user.id).maybeSingle();
          profile = (row as CachedProfile | null) ?? null;
          if (profile) sessionStorage.setItem(pkey, JSON.stringify(profile));
        }
        next = { name: nameFor(user.email, user.phone, profile), avatarUrl: profile?.avatar_url ?? null, admin: admin === "1" };
      }
      last = next;
      if (alive) setAccount(next);
    };
    load().catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      load().catch(() => {});
    });
    const onForget = () => setAccount(null);
    const onRefresh = () => load().catch(() => {});
    window.addEventListener("hl-account", onForget);
    window.addEventListener("hl-account-refresh", onRefresh);
    return () => {
      alive = false;
      window.removeEventListener("hl-account", onForget);
      window.removeEventListener("hl-account-refresh", onRefresh);
      sub.subscription.unsubscribe();
    };
    // re-check after each page change: logging in or out happens on the server
  }, [pathname]);

  return account;
}
