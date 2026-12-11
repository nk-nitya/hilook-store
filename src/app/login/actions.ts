"use server";
import { redirect } from "next/navigation";
import { rateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { emailSchema, otpSchema } from "@/lib/validation";

export type LoginState = {
  step: "email" | "code";
  email?: string;
  error?: string;
  notice?: string;
  next?: string;
};

function safeNext(next: unknown): string {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/account";
}

async function sendCode(_prev: LoginState, form: FormData): Promise<LoginState> {
  const next = safeNext(form.get("next"));
  const parsed = emailSchema.safeParse(form.get("email"));
  if (!parsed.success) return { step: "email", error: parsed.error.issues[0].message, next };
  const email = parsed.data;

  if (!(await rateLimit("otp-ip", 10, 60 * 60)) || !(await rateLimit("otp-email", 5, 60 * 60, email))) {
    return { step: "email", error: "Too many attempts. Please try again in an hour.", next };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) {
    console.error("signInWithOtp", error.code, error.status, error.message);
    return { step: "email", error: sendErrorMessage(error.code, error.status), next };
  }
  return { step: "code", email, next };
}

/** Turns Supabase's reason into a message a shopper can act on. */
function sendErrorMessage(code: string | undefined, status: number | undefined): string {
  if (code === "email_address_not_authorized") {
    // Supabase's built-in mailer only sends to the project's own team.
    // Custom SMTP (Brevo) must be set up before customers can log in.
    return "We could not email this address yet. Please contact us, or try again later.";
  }
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || status === 429) {
    return "Too many codes were sent just now. Please wait a minute and try again.";
  }
  if (code === "email_address_invalid") return "This email address cannot receive mail. Please check it.";
  return "Could not send the code. Please try again in a few minutes.";
}

async function verifyCode(prev: LoginState, form: FormData): Promise<LoginState> {
  const next = safeNext(form.get("next"));
  const email = emailSchema.safeParse(form.get("email"));
  const token = otpSchema.safeParse(form.get("token"));
  if (!email.success) return { step: "email", error: "Please enter your email again.", next };
  if (!token.success) return { step: "code", email: email.data, error: token.error.issues[0].message, next };

  if (!(await rateLimit("otp-verify", 10, 15 * 60, email.data))) {
    return { step: "code", email: email.data, error: "Too many attempts. Please wait 15 minutes.", next };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email: email.data, token: token.data, type: "email" });
  if (error) return { step: "code", email: email.data, error: "That code is wrong or has expired.", next };
  redirect(next);
}

/** One action for both steps: send the code, then check it. */
export async function login(prev: LoginState, form: FormData): Promise<LoginState> {
  const intent = form.get("intent");
  if (intent === "reset") return { step: "email", next: prev.next };
  if (intent === "resend") {
    const sent = await sendCode(prev, form);
    // Stay on the code screen and say so, unless sending failed.
    return sent.step === "code" ? { ...sent, error: undefined, notice: "We sent a new code." } : sent;
  }
  return form.has("token") ? verifyCode(prev, form) : sendCode(prev, form);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
