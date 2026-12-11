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
  siteUrl: () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  storeName: () => process.env.NEXT_PUBLIC_STORE_NAME ?? "Hi-Look Overseas",
  supportEmail: () => process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@hilookoverseas.com",
  supportPhone: () => process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? "",
  supabaseUrl: () => required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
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
};
