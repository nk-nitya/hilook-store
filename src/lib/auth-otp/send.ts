import "server-only";
import { env } from "@/lib/env";

type SendResult = { ok: true } | { ok: false; error: string };

/** Last 10 digits of whatever Supabase gives us ("919876543210" or "+91 98765 43210"). */
export function tenDigits(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

/**
 * Sends a login code over WhatsApp using an approved "Authentication"
 * template with a copy-code button (README Step 10). Meta charges about
 * ₹0.12 to ₹0.15 per code in India and no DLT registration is needed.
 */
async function viaWhatsApp(phone: string, otp: string): Promise<SendResult> {
  const url = `https://graph.facebook.com/${env.whatsappGraphVersion()}/${env.whatsappPhoneNumberId()}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.whatsappToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: `91${tenDigits(phone)}`,
      type: "template",
      template: {
        name: env.whatsappOtpTemplate(),
        language: { code: env.whatsappOtpLanguage() },
        components: [
          { type: "body", parameters: [{ type: "text", text: otp }] },
          { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: otp }] },
        ],
      },
    }),
    cache: "no-store",
  });
  if (res.ok) return { ok: true };
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
  return { ok: false, error: json.error?.message ?? `WhatsApp HTTP ${res.status}` };
}

/**
 * Sends a login code by SMS through Fast2SMS's DLT route. Needs a DLT
 * registration (about ₹5,900 a year) with an approved OTP template whose
 * only variable is the code. About ₹0.25 per SMS.
 */
async function viaFast2Sms(phone: string, otp: string): Promise<SendResult> {
  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: { authorization: env.fast2smsApiKey(), "Content-Type": "application/json" },
    body: JSON.stringify({
      route: "dlt",
      sender_id: env.fast2smsSenderId(),
      message: env.fast2smsTemplateId(),
      variables_values: otp,
      numbers: tenDigits(phone),
      flash: 0,
    }),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { return?: boolean; message?: unknown };
  if (res.ok && json.return !== false) return { ok: true };
  return { ok: false, error: `Fast2SMS: ${JSON.stringify(json.message ?? res.status).slice(0, 300)}` };
}

export async function sendLoginCode(phone: string, otp: string): Promise<SendResult> {
  try {
    return env.otpChannel() === "fast2sms" ? await viaFast2Sms(phone, otp) : await viaWhatsApp(phone, otp);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
