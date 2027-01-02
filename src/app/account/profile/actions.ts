"use server";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { isPhoto } from "@/lib/image-type";
import { createClient } from "@/lib/supabase/server";
import { profileFormSchema } from "@/lib/validation";

export type ProfileState = { ok?: boolean; error?: string; field?: string };

/** Only photos in this person's own folder of the avatars bucket are accepted. */
function avatarOk(url: string, userId: string): boolean {
  if (url === "") return true;
  const prefix = `${env.supabaseUrl()}/storage/v1/object/public/avatars/${userId}/`;
  return url.startsWith(prefix) && url.length < 1000 && !url.includes("..");
}

/** Reads the start of the uploaded file to make sure it really is a photo. */
async function looksLikePhoto(url: string): Promise<boolean> {
  if (url === "") return true;
  try {
    const res = await fetch(url, { headers: { Range: "bytes=0-15" }, cache: "no-store", redirect: "error" });
    return res.ok && isPhoto(new Uint8Array(await res.arrayBuffer()));
  } catch {
    return false;
  }
}

export async function updateProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return { error: "Your session ended. Please log in again." };
  if (!(await rateLimit("profile", 30, 10 * 60, user.id))) return { error: "Too many changes. Please wait a few minutes." };

  const parsed = profileFormSchema.safeParse({
    username: form.get("username") ?? "",
    fullName: form.get("fullName") ?? "",
    phone: form.get("phone") ?? "",
    contactEmail: form.get("contactEmail") ?? "",
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.message, field: String(issue.path[0] ?? "") };
  }
  const v = parsed.data;
  const avatarUrl = String(form.get("avatarUrl") ?? "");
  if (!avatarOk(avatarUrl, user.id) || !(await looksLikePhoto(avatarUrl))) return { error: "Please upload the photo again." };

  const { error } = await supabase
    .from("profiles")
    .update({
      username: v.username,
      full_name: v.fullName || null,
      // Someone who logs in by mobile keeps that number; others may add one.
      ...(user.phone ? {} : { phone: v.phone || null }),
      // Someone who logs in by email keeps that email; others may add one.
      ...(user.email ? {} : { email: v.contactEmail || null }),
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
