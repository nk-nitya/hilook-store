"use server";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";
import { emailSchema, mobileSchema, otpSchema, usernameSchema } from "@/lib/validation";

export type LoginMethod = "email" | "phone";

export type LoginState = {
  step: "start" | "code" | "profile";
  method: LoginMethod;
  email?: string;
  /** 10-digit Indian mobile number */
  phone?: string;
  error?: string;
  notice?: string;
  next?: string;
  /** For the "choose a username" step */
  suggestion?: string;
  fullName?: string;
  needsEmail?: boolean;
};

function methodOf(form: FormData): LoginMethod {
  return form.get("method") === "phone" && env.phoneLoginEnabled() ? "phone" : "email";
}

async function sendCode(form: FormData): Promise<LoginState> {
  const next = safeNext(form.get("next"));
  const method = methodOf(form);
  // Supabase checks this answer. It is refused there, not here, so bots that skip our website are stopped too.
  const captchaToken = String(form.get("cf-turnstile-response") ?? "").slice(0, 2048) || undefined;

  if (method === "phone") {
    const parsed = mobileSchema.safeParse(form.get("phone") ?? "");
    if (!parsed.success) return { step: "start", method, error: parsed.error.issues[0].message, next };
    const phone = parsed.data;
    if (!(await rateLimit("otp-ip", 10, 60 * 60)) || !(await rateLimit("otp-phone", 5, 60 * 60, phone))) {
      return { step: "start", method, phone, error: "Too many attempts. Please try again in an hour.", next };
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({ phone: `+91${phone}`, options: { shouldCreateUser: true, captchaToken } });
    if (error) {
      console.error("signInWithOtp phone", error.code, error.status, error.message);
      return { step: "start", method, phone, error: sendErrorMessage(error.code, error.status, "phone"), next };
    }
    return { step: "code", method, phone, next };
  }

  const parsed = emailSchema.safeParse(form.get("email"));
  if (!parsed.success) return { step: "start", method, error: parsed.error.issues[0].message, next };
  const email = parsed.data;

  if (!(await rateLimit("otp-ip", 10, 60 * 60)) || !(await rateLimit("otp-email", 5, 60 * 60, email))) {
    return { step: "start", method, email, error: "Too many attempts. Please try again in an hour.", next };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, captchaToken } });
  if (error) {
    console.error("signInWithOtp", error.code, error.status, error.message);
    return { step: "start", method, email, error: sendErrorMessage(error.code, error.status, "email"), next };
  }
  return { step: "code", method, email, next };
}

/** Turns Supabase's reason into a message a shopper can act on. */
function sendErrorMessage(code: string | undefined, status: number | undefined, method: LoginMethod): string {
  if (code === "captcha_failed") return "We could not check that you are a person. Please refresh the page and try again.";
  if (code === "email_address_not_authorized") {
    // Supabase's built-in mailer only sends to the project's own team.
    // Custom SMTP (Brevo) must be set up before customers can log in.
    return "We could not email this address yet. Please contact us, or try again later.";
  }
  if (code === "phone_provider_disabled" || code === "sms_send_failed" || code === "hook_timeout" || code === "unexpected_failure") {
    return method === "phone"
      ? "We could not send a code to this number right now. Please log in with your email instead."
      : "Could not send the code. Please try again in a few minutes.";
  }
  if (code === "over_email_send_rate_limit" || code === "over_sms_send_rate_limit" || code === "over_request_rate_limit" || status === 429) {
    return "Too many codes were sent just now. Please wait a minute and try again.";
  }
  if (code === "email_address_invalid") return "This email address cannot receive mail. Please check it.";
  if (code === "validation_failed" && method === "phone") return "Please check your mobile number.";
  return "Could not send the code. Please try again in a few minutes.";
}

async function verifyCode(form: FormData): Promise<LoginState> {
  const next = safeNext(form.get("next"));
  const method = methodOf(form);
  const token = otpSchema.safeParse(form.get("token"));
  const supabase = await createClient();

  let identity: { email?: string; phone?: string };
  let verifyError: unknown;
  if (method === "phone") {
    const phone = mobileSchema.safeParse(form.get("phone") ?? "");
    if (!phone.success) return { step: "start", method, error: "Please enter your mobile number again.", next };
    identity = { phone: phone.data };
    if (!token.success) return { step: "code", method, ...identity, error: token.error.issues[0].message, next };
    if (!(await rateLimit("otp-verify", 10, 15 * 60, phone.data))) {
      return { step: "code", method, ...identity, error: "Too many attempts. Please wait 15 minutes.", next };
    }
    ({ error: verifyError } = await supabase.auth.verifyOtp({ phone: `+91${phone.data}`, token: token.data, type: "sms" }));
  } else {
    const email = emailSchema.safeParse(form.get("email"));
    if (!email.success) return { step: "start", method, error: "Please enter your email again.", next };
    identity = { email: email.data };
    if (!token.success) return { step: "code", method, ...identity, error: token.error.issues[0].message, next };
    if (!(await rateLimit("otp-verify", 10, 15 * 60, email.data))) {
      return { step: "code", method, ...identity, error: "Too many attempts. Please wait 15 minutes.", next };
    }
    ({ error: verifyError } = await supabase.auth.verifyOtp({ email: email.data, token: token.data, type: "email" }));
  }
  if (verifyError) return { step: "code", method, ...identity, error: "That code is wrong or has expired.", next };

  // New here? Ask for a username before going on.
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (user) {
    const { data: profile, error } = await supabase.from("profiles").select("username, full_name, email").eq("id", user.id).maybeSingle();
    if (!error && profile && !profile.username) {
      return {
        step: "profile",
        method,
        ...identity,
        next,
        fullName: profile.full_name ?? "",
        suggestion: suggestUsername(identity.email ?? profile.full_name ?? ""),
        needsEmail: !user.email && !profile.email,
      };
    }
  }
  redirect(next);
}

function suggestUsername(from: string): string {
  const base = from.split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "").replace(/^[._]+|[._]+$/g, "").slice(0, 16);
  return base.length >= 3 ? base : "";
}

async function saveProfile(prev: LoginState, form: FormData): Promise<LoginState> {
  const next = safeNext(form.get("next"));
  const back = { ...prev, step: "profile" as const, next, fullName: String(form.get("fullName") ?? "") };
  const username = usernameSchema.safeParse(form.get("username") ?? "");
  if (!username.success) return { ...back, suggestion: String(form.get("username") ?? ""), error: username.error.issues[0].message };
  const fullName = String(form.get("fullName") ?? "").trim().slice(0, 100);
  let contactEmail: string | null = null;
  if (prev.needsEmail && form.get("contactEmail")) {
    const e = emailSchema.safeParse(form.get("contactEmail"));
    if (!e.success) return { ...back, suggestion: username.data, error: e.error.issues[0].message };
    contactEmail = e.data;
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { step: "start", method: prev.method, next, error: "Your session ended. Please log in again." };

  const { error } = await supabase
    .from("profiles")
    .update({
      username: username.data,
      full_name: fullName || null,
      ...(contactEmail ? { email: contactEmail } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", auth.user.id);
  if (error) {
    if (error.code === "23505") return { ...back, suggestion: username.data, error: "That username is taken. Please try another." };
    console.error("save username", error.code, error.message);
    return { ...back, suggestion: username.data, error: "Could not save your username. Please try again." };
  }
  redirect(next);
}

/** Is this username free? Used while the shopper types. */
export async function checkUsername(candidate: string): Promise<{ ok: boolean; message: string }> {
  const parsed = usernameSchema.safeParse(candidate);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  // Stops someone from testing thousands of names to find out which accounts exist.
  if (!(await rateLimit("username", 60, 10 * 60))) return { ok: true, message: "" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("username_available", { candidate: parsed.data });
  if (error) return { ok: true, message: "" };
  return data ? { ok: true, message: "Available" } : { ok: false, message: "That username is taken" };
}

/** One action for every step: send the code, check it, then choose a username. */
export async function login(prev: LoginState, form: FormData): Promise<LoginState> {
  const intent = form.get("intent");
  const method = methodOf(form);
  if (intent === "switch") return { step: "start", method, next: prev.next };
  if (intent === "reset") return { step: "start", method, next: prev.next, email: prev.email, phone: prev.phone };
  if (intent === "profile") return saveProfile(prev, form);
  if (intent === "resend") {
    const sent = await sendCode(form);
    // Stay on the code screen and say so, unless sending failed.
    return sent.step === "code" ? { ...sent, error: undefined, notice: "We sent a new code." } : sent;
  }
  return form.has("token") ? verifyCode(form) : sendCode(form);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
