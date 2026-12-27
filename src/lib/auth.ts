import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// cache() makes these run once per page load, however many components ask.
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});

export async function requireUser(next = "/account") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export const isAdmin = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_admin");
  return !error && data === true;
});

export type AdminStatus = "none" | "setup" | "verify" | "ok";

/**
 * "setup": an admin who has not added an authenticator app yet.
 * "verify": has one, but has not typed its code in this login.
 */
export const adminStatus = cache(async (): Promise<AdminStatus> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_status");
  if (!error) return data as AdminStatus;
  // PGRST202: migration 0006 has not been run yet, so there is no second code to ask for.
  if (error.code === "PGRST202") return (await isAdmin()) ? "ok" : "none";
  console.error("admin_status", error.code, error.message);
  return "none";
});

/** Use at the top of every admin page and admin action. */
export async function requireAdmin() {
  const user = await requireUser("/admin");
  const status = await adminStatus();
  if (status === "none") redirect("/?error=not-admin");
  if (status !== "ok") redirect("/admin-check");
  return user;
}

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  username: string | null;
  avatar_url: string | null;
};

/** The signed-in person's profile row, or null. Runs once per page load. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, phone, username, avatar_url")
    .eq("id", user.id)
    .maybeSingle<Profile>();
  if (error) {
    // Before migration 0005 the new columns do not exist yet: fall back to the old ones.
    const { data: old } = await supabase.from("profiles").select("id, email, full_name, phone").eq("id", user.id).maybeSingle();
    return old ? { ...old, username: null, avatar_url: null } : null;
  }
  return data ?? null;
});

/** What to call someone in menus: username, else first name, else email or number. */
export function displayName(user: { email?: string | null; phone?: string | null }, profile: Profile | null): string {
  if (profile?.username) return profile.username;
  if (profile?.full_name) return profile.full_name.split(" ")[0];
  if (user.email) return user.email.split("@")[0];
  if (user.phone) return `+${user.phone}`;
  return "there";
}
