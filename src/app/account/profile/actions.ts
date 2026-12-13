"use server";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { profileFormSchema } from "@/lib/validation";

export type ProfileState = { ok?: boolean; error?: string; field?: string };

/** Only photos in this person's own folder of the avatars bucket are accepted. */
function avatarOk(url: string, userId: string): boolean {
  if (url === "") return true;
  const prefix = `${env.supabaseUrl()}/storage/v1/object/public/avatars/${userId}/`;
  return url.startsWith(prefix) && url.length < 1000 && !url.includes("..");
}

export async function updateProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return { error: "Your session ended. Please log in again." };

  const parsed = profileFormSchema.safeParse({
    username: form.get("username") ?? "",
    fullName: form.get("fullName") ?? "",
    phone: form.get("phone") ?? "",
    contactEmail: form.get("contactEmail") ?? "",
    dateOfBirth: form.get("dateOfBirth") ?? "",
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.message, field: String(issue.path[0] ?? "") };
  }
  const v = parsed.data;
  const avatarUrl = String(form.get("avatarUrl") ?? "");
  if (!avatarOk(avatarUrl, user.id)) return { error: "Please upload the photo again." };

  const { error } = await supabase
    .from("profiles")
    .update({
      username: v.username,
      full_name: v.fullName || null,
      // Someone who logs in by mobile keeps that number; others may add one.
      ...(user.phone ? {} : { phone: v.phone || null }),
      // Someone who logs in by email keeps that email; others may add one.
      ...(user.email ? {} : { email: v.contactEmail || null }),
      date_of_birth: v.dateOfBirth || null,
      avatar_url: avatarUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { error: "That username is taken. Please try another.", field: "username" };
    console.error("update profile", error.code, error.message);
    return { error: "Could not save your changes. Please try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
