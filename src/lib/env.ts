import { BUSINESS } from "@/lib/business";
import { normalizeSupabaseUrl } from "@/lib/supabase-url";

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See .env.example and README.md.`);
  }
  return value;
}

function rupeesToPaise(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Math.round((Number.isFinite(n) && value !== undefined && value !== "" ? n : fallback) * 100);
}

export const env = {
  /** Closed until SHOP_OPEN=true: people can look around, but only an admin can place (test) orders. */
  shopOpen: () => (process.env.SHOP_OPEN ?? "").trim().toLowerCase() === "true",
  siteUrl: () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  storeName: () => process.env.NEXT_PUBLIC_STORE_NAME ?? "Hi-Look Overseas",
  supportEmail: () => BUSINESS.email,
  supportPhone: () => BUSINESS.phone,
  supabaseUrl: () => required("NEXT_PUBLIC_SUPABASE_URL", normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)),
  supabasePublishableKey: () =>
    required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  supabaseSecretKey: () => required("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY),
  razorpayKeyId: () => required("NEXT_PUBLIC_RAZORPAY_KEY_ID", process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
  razorpayKeySecret: () => required("RAZORPAY_KEY_SECRET", process.env.RAZORPAY_KEY_SECRET),
  razorpayWebhookSecret: () => required("RAZORPAY_WEBHOOK_SECRET", process.env.RAZORPAY_WEBHOOK_SECRET),
  shiprocketEnabled: () => Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD),
  shiprocketEmail: () => process.env.SHIPROCKET_EMAIL ?? "",
  shiprocketPassword: () => process.env.SHIPROCKET_PASSWORD ?? "",
  shiprocketPickupPincode: () => process.env.SHIPROCKET_PICKUP_PINCODE ?? "",
  shiprocketPickupLocation: () => process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
  flatShippingPaise: () => rupeesToPaise(process.env.FLAT_SHIPPING_FEE, 79),
  freeShippingAbovePaise: () => rupeesToPaise(process.env.FREE_SHIPPING_ABOVE, 999),
  codEnabled: () => (process.env.ENABLE_COD ?? "true").toLowerCase() === "true",
  codFeePaise: () => rupeesToPaise(process.env.COD_FEE, 49),
  // Order emails through Brevo. Off until the API key is set.
  orderEmailsEnabled: () => Boolean(process.env.BREVO_API_KEY),
  brevoApiKey: () => required("BREVO_API_KEY", process.env.BREVO_API_KEY),
  /** Must be on a domain that Brevo has verified. */
  orderEmailFrom: () => process.env.ORDER_EMAIL_FROM || "no-reply@hilookoverseas.com",
  /** Where alerts about new orders go. */
  orderAlertEmail: () => process.env.ORDER_ALERT_EMAIL || BUSINESS.email,
  // WhatsApp Cloud API (Meta). The bot stays off until the token and number id are set.
  whatsappEnabled: () => Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
  whatsappToken: () => required("WHATSAPP_ACCESS_TOKEN", process.env.WHATSAPP_ACCESS_TOKEN),
  whatsappPhoneNumberId: () => required("WHATSAPP_PHONE_NUMBER_ID", process.env.WHATSAPP_PHONE_NUMBER_ID),
  whatsappAppSecret: () => required("WHATSAPP_APP_SECRET", process.env.WHATSAPP_APP_SECRET),
  whatsappVerifyToken: () => required("WHATSAPP_VERIFY_TOKEN", process.env.WHATSAPP_VERIFY_TOKEN),
  whatsappGraphVersion: () => process.env.WHATSAPP_GRAPH_VERSION || "v25.0",
  // Login with a mobile number. Stays hidden until Supabase phone login and an
  // OTP sender are set up (README Step 10), then set ENABLE_PHONE_LOGIN=true.
  // Must match Supabase -> Authentication -> Sign In / Providers -> Email -> "Email OTP Length" (6 to 8).
  loginCodeLength: () => Math.min(8, Math.max(6, Number(process.env.LOGIN_CODE_LENGTH) || 6)),
  /** Cloudflare Turnstile site key. Turns on the bot check at login (README "Bot check at login"). */
  botCheckSiteKey: () => (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "").trim(),
  phoneLoginEnabled: () => (process.env.ENABLE_PHONE_LOGIN ?? "").toLowerCase() === "true",
  sendSmsHookSecret: () => required("SEND_SMS_HOOK_SECRET", process.env.SEND_SMS_HOOK_SECRET),
  /** "whatsapp" (default) or "fast2sms". */
  otpChannel: () => ((process.env.OTP_CHANNEL ?? "whatsapp").toLowerCase() === "fast2sms" ? "fast2sms" : "whatsapp") as "whatsapp" | "fast2sms",
  whatsappOtpTemplate: () => process.env.WHATSAPP_OTP_TEMPLATE || "login_code",
  whatsappOtpLanguage: () => process.env.WHATSAPP_OTP_LANGUAGE || "en",
  fast2smsApiKey: () => required("FAST2SMS_API_KEY", process.env.FAST2SMS_API_KEY),
  fast2smsSenderId: () => required("FAST2SMS_SENDER_ID", process.env.FAST2SMS_SENDER_ID),
  fast2smsTemplateId: () => required("FAST2SMS_TEMPLATE_ID", process.env.FAST2SMS_TEMPLATE_ID),
  whatsappSupportHours: () => process.env.WHATSAPP_SUPPORT_HOURS || "Mon to Sat, 10 AM to 7 PM",
};
