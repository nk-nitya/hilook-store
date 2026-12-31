import "server-only";
import { env } from "@/lib/env";
import { chargeableGrams, parcelFor } from "@/lib/parcel";
import type { Order, OrderItem } from "@/lib/types";

const BASE = "https://apiv2.shiprocket.in/v1/external";

// Shiprocket tokens last about 10 days. Keep one per server instance.
let cachedToken: { value: string; expires: number } | null = null;

async function token(): Promise<string> {
  if (cachedToken && cachedToken.expires > Date.now()) return cachedToken.value;
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: env.shiprocketEmail(), password: env.shiprocketPassword() }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Shiprocket login failed (${res.status})`);
  const json = (await res.json()) as { token?: string };
  if (!json.token) throw new Error("Shiprocket login returned no token");
  cachedToken = { value: json.token, expires: Date.now() + 8 * 24 * 60 * 60 * 1000 };
  return json.token;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await token()}`,
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 401) cachedToken = null;
    throw new Error(`Shiprocket ${path} failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return (text ? JSON.parse(text) : {}) as T;
}

export type ShippingQuote = {
  serviceable: boolean;
  /** Courier charge in paise (before any free-shipping rule). */
  ratePaise: number;
  etdDays: number | null;
  courierName: string | null;
};

type ServiceabilityResponse = {
  status?: number;
  data?: {
    available_courier_companies?: Array<{
      courier_company_id: number;
      courier_name: string;
      rate: number | string;
      estimated_delivery_days?: number | string;
    }>;
  };
};

export async function checkServiceability(pincode: string, weightGrams: number, cod: boolean): Promise<ShippingQuote> {
  const params = new URLSearchParams({
    pickup_postcode: env.shiprocketPickupPincode(),
    delivery_postcode: pincode,
    weight: Math.max(0.1, chargeableGrams(weightGrams) / 1000).toFixed(2),
    cod: cod ? "1" : "0",
  });
  const json = await call<ServiceabilityResponse>(`/courier/serviceability/?${params}`);
  const couriers = json.data?.available_courier_companies ?? [];
  if (couriers.length === 0) return { serviceable: false, ratePaise: 0, etdDays: null, courierName: null };
  const cheapest = couriers.reduce((a, b) => (Number(b.rate) < Number(a.rate) ? b : a));
  const etd = Number(cheapest.estimated_delivery_days);
  return {
    serviceable: true,
    ratePaise: Math.ceil(Number(cheapest.rate)) * 100,
    etdDays: Number.isFinite(etd) ? etd : null,
    courierName: cheapest.courier_name,
  };
}

/** Creates the order in Shiprocket. Returns Shiprocket's order and shipment ids. */
export async function createShipment(order: Order, items: OrderItem[]) {
  const weightGrams = items.reduce((sum, i) => sum + i.weight_grams * i.quantity, 0);
  const weightKg = Math.max(0.1, weightGrams / 1000);
  const [firstName, ...rest] = order.shipping_name.trim().split(/\s+/);
  const body = {
    order_id: order.order_number,
    order_date: new Date(order.created_at).toISOString().slice(0, 16).replace("T", " "),
    pickup_location: env.shiprocketPickupLocation(),
    billing_customer_name: firstName,
    billing_last_name: rest.join(" ") || ".",
    billing_address: order.address_line1,
    billing_address_2: order.address_line2 ?? "",
    billing_city: order.city,
    billing_pincode: order.pincode,
    billing_state: order.state,
    billing_country: "India",
    billing_email: order.email ?? "",
    billing_phone: order.phone,
    shipping_is_billing: true,
    order_items: items.map((i) => ({
      name: i.variant_name ? `${i.name} - ${i.variant_name}` : i.name,
      sku: i.sku || i.product_id || i.id,
      units: i.quantity,
      selling_price: i.unit_price_paise / 100,
    })),
    payment_method: order.payment_method === "cod" ? "COD" : "Prepaid",
    shipping_charges: order.shipping_paise / 100,
    sub_total: (order.subtotal_paise + order.cod_fee_paise) / 100,
    // Same parcel size as the price shown at checkout. Adjust in Shiprocket if needed.
    ...parcelFor(weightGrams),
    weight: Number(weightKg.toFixed(2)),
  };
  const json = await call<{ order_id?: number; shipment_id?: number; status?: string }>(
    "/orders/create/adhoc",
    { method: "POST", body: JSON.stringify(body) },
  );
  if (!json.order_id || !json.shipment_id) {
    throw new Error(`Shiprocket did not return a shipment: ${JSON.stringify(json).slice(0, 300)}`);
  }
  return { shiprocketOrderId: String(json.order_id), shipmentId: String(json.shipment_id) };
}

/** Picks a courier (Shiprocket's recommendation) and schedules pickup. */
export async function assignCourierAndPickup(shipmentId: string) {
  const awb = await call<{
    awb_assign_status?: number;
    response?: { data?: { awb_code?: string; courier_name?: string } };
    message?: string;
  }>("/courier/assign/awb", { method: "POST", body: JSON.stringify({ shipment_id: shipmentId }) });
  const data = awb.response?.data;
  if (!data?.awb_code) throw new Error(awb.message ?? "Shiprocket could not assign a courier");
  await call("/courier/generate/pickup", {
    method: "POST",
    body: JSON.stringify({ shipment_id: [shipmentId] }),
  });
  return { awbCode: data.awb_code, courierName: data.courier_name ?? null };
}

export type TrackingInfo = { status: string | null; url: string | null; events: Array<{ date: string; activity: string; location: string }> };

export async function trackShipment(shipmentId: string): Promise<TrackingInfo> {
  const json = await call<{
    tracking_data?: {
      track_url?: string;
      shipment_track?: Array<{ current_status?: string }>;
      shipment_track_activities?: Array<{ date: string; activity: string; location: string }>;
    };
  }>(`/courier/track/shipment/${encodeURIComponent(shipmentId)}`);
  const t = json.tracking_data;
  return {
    status: t?.shipment_track?.[0]?.current_status ?? null,
    url: t?.track_url ?? null,
    events: (t?.shipment_track_activities ?? []).slice(0, 10),
  };
}
