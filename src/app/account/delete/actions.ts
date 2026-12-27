"use server";
import { redirect } from "next/navigation";
import { adminStatus } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { createAdminClient, createClient } from "@/lib/supabase/server";

export type DeleteState = { error?: string };

export async function deleteAccount(_prev: DeleteState, form: FormData): Promise<DeleteState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) redirect("/login?next=/account/delete");
  if (String(form.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") return { error: "Please type DELETE to confirm." };
  if (!(await rateLimit("delete-account", 5, 60 * 60, user.id))) return { error: "Too many attempts. Please try again in an hour." };
  if ((await adminStatus()) !== "none") return { error: "Admin accounts cannot be deleted here." };

  const db = createAdminClient();
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error: openError } = await db
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    // An unpaid order can still be paid for a while, so wait a day.
    .or(`status.in.(paid,cod_confirmed,processing,shipped),and(status.eq.pending_payment,created_at.gt.${dayAgo})`);
  if (openError) {
    console.error("delete account: open orders", openError.message);
    return { error: "Could not delete your account right now. Please try again." };
  }
  if (count) return { error: "You have an order on the way. You can delete your account once it is delivered or cancelled." };

  const { data: files } = await db.storage.from("avatars").list(user.id, { limit: 1000 });
  if (files?.length) {
    const { error } = await db.storage.from("avatars").remove(files.map((f) => `${user.id}/${f.name}`));
    if (error) {
      console.error("delete account: photo", error.message);
      return { error: "Could not delete your account right now. Please try again." };
    }
  }
  // Removes the login. The profile goes with it; past orders stay, no longer linked to it.
  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("delete account", error.message);
    return { error: "Could not delete your account right now. Please try again." };
  }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/account-deleted");
}
