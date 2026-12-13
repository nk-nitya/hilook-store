"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Account = { email: string; admin: boolean } | null;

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
  try {
    Object.keys(sessionStorage).filter((k) => k.startsWith("hl-admin:")).forEach((k) => sessionStorage.removeItem(k));
  } catch {}
  window.dispatchEvent(new Event("hl-account"));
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
          const { data: isAdmin } = await supabase.rpc("is_admin");
          admin = isAdmin === true ? "1" : "0";
          sessionStorage.setItem(key, admin);
        }
        next = { email: user.email ?? user.phone ?? "", admin: admin === "1" };
      }
      last = next;
      if (alive) setAccount(next);
    };
    load().catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      load().catch(() => {});
    });
    const onForget = () => setAccount(null);
    window.addEventListener("hl-account", onForget);
    return () => {
      alive = false;
      window.removeEventListener("hl-account", onForget);
      sub.subscription.unsubscribe();
    };
    // re-check after each page change: logging in or out happens on the server
  }, [pathname]);

  return account;
}
