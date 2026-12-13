import { NextResponse } from "next/server";
import { verifyStandardWebhook } from "@/lib/auth-otp/standard-webhook";
import { sendLoginCode } from "@/lib/auth-otp/send";
import { env } from "@/lib/env";

/**
 * Supabase calls this "Send SMS hook" whenever someone asks for a login code
 * by mobile number, and we deliver the code over WhatsApp or SMS.
 * Supabase -> Authentication -> Auth Hooks -> Send SMS hook -> HTTPS:
 * https://www.hilookoverseas.com/api/webhooks/auth-sms
 */
export async function POST(request: Request) {
  const raw = await request.text();
  let secret: string;
  try {
    secret = env.sendSmsHookSecret();
  } catch {
    return hookError(500, "Phone login is not set up on the website yet.");
  }
  const ok = verifyStandardWebhook(
    raw,
    {
      id: request.headers.get("webhook-id"),
      timestamp: request.headers.get("webhook-timestamp"),
      signature: request.headers.get("webhook-signature"),
    },
    secret,
  );
  if (!ok) return hookError(401, "Invalid signature");

  let phone = "";
  let otp = "";
  try {
    const body = JSON.parse(raw) as { user?: { phone?: string }; sms?: { otp?: string } };
    phone = body.user?.phone ?? "";
    otp = body.sms?.otp ?? "";
  } catch {
    return hookError(400, "Bad request");
  }
  if (!/^[0-9]{4,10}$/.test(otp) || phone.replace(/\D/g, "").length < 10) return hookError(400, "Bad request");

  const sent = await sendLoginCode(phone, otp);
  if (!sent.ok) {
    console.error("login code not sent", sent.error);
    return hookError(502, "Could not send the code. Please try again.");
  }
  return NextResponse.json({}, { headers: { "Cache-Control": "no-store" } });
}

function hookError(status: number, message: string) {
  return NextResponse.json({ error: { http_code: status, message } }, { status });
}
