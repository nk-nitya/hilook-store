import { BUSINESS, businessName } from "@/lib/business";
import type { Order, OrderItem } from "@/lib/types";

/**
 * Delivery and the cash on delivery fee are part of the sale, so they are taxed
 * at the same rate as the goods. Set to false only if your CA says so.
 */
export const GST_ON_DELIVERY = true;

/** GST state codes, for the place of supply. Keys match INDIAN_STATES. */
export const STATE_CODES: Record<string, string> = {
  "Jammu and Kashmir": "01", "Himachal Pradesh": "02", Punjab: "03", Chandigarh: "04", Uttarakhand: "05",
  Haryana: "06", Delhi: "07", Rajasthan: "08", "Uttar Pradesh": "09", Bihar: "10", Sikkim: "11",
  "Arunachal Pradesh": "12", Nagaland: "13", Manipur: "14", Mizoram: "15", Tripura: "16", Meghalaya: "17",
  Assam: "18", "West Bengal": "19", Jharkhand: "20", Odisha: "21", Chhattisgarh: "22", "Madhya Pradesh": "23",
  Gujarat: "24", "Dadra and Nagar Haveli and Daman and Diu": "26", Maharashtra: "27", Karnataka: "29", Goa: "30",
  Lakshadweep: "31", Kerala: "32", "Tamil Nadu": "33", Puducherry: "34", "Andaman and Nicobar Islands": "35",
  Telangana: "36", "Andhra Pradesh": "37", Ladakh: "38",
};

/** The official spelling of a state, however it was typed. Undefined when it is not known. */
export function findState(name: string): string | undefined {
  const k = name.trim().toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ");
  return Object.keys(STATE_CODES).find((s) => s.toLowerCase() === k);
}

export type GstDetails = { hsn: string; rate: number };

export type InvoiceLine = {
  description: string;
  /** Empty for delivery and fees, which follow the goods. */
  hsn: string;
  rate: number;
  quantity: number | null;
  unitPricePaise: number | null;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalPaise: number;
};

/** Everything printed on an invoice. Saved with it, so later changes never alter an old invoice. */
export type InvoiceData = {
  seller: { name: string; owner: string; address: string; state: string; stateCode: string; gstin: string; email: string; phone: string };
  buyer: { name: string; address: string[]; phone: string; state: string; stateCode: string };
  orderNumber: string;
  orderDate: string;
  payment: "razorpay" | "cod";
  interState: boolean;
  lines: InvoiceLine[];
  totals: { taxablePaise: number; cgstPaise: number; sgstPaise: number; igstPaise: number; totalPaise: number };
};

/** Splits a price that already includes GST into its value and its tax. */
export function splitTax(grossPaise: number, rate: number, interState: boolean) {
  if (interState) {
    const igstPaise = Math.round((grossPaise * rate) / (100 + rate));
    return { taxablePaise: grossPaise - igstPaise, cgstPaise: 0, sgstPaise: 0, igstPaise };
  }
  // The two halves must be equal.
  const half = Math.round((grossPaise * rate) / (100 + rate) / 2);
  return { taxablePaise: grossPaise - 2 * half, cgstPaise: half, sgstPaise: half, igstPaise: 0 };
}

/** Shares an amount between the GST rates in an order, by the value of the goods at each rate. */
function shareByRate(amountPaise: number, goods: InvoiceLine[]): { rate: number; paise: number }[] {
  const byRate = new Map<number, number>();
  for (const g of goods) byRate.set(g.rate, (byRate.get(g.rate) ?? 0) + g.totalPaise);
  const rates = [...byRate];
  const value = rates.reduce((s, [, v]) => s + v, 0);
  let left = amountPaise;
  return rates.map(([rate, v], i) => {
    const paise = i === rates.length - 1 ? left : Math.round((amountPaise * v) / value);
    left -= paise;
    return { rate, paise };
  });
}

/** Works out the invoice for an order. "details" has the HSN code and rate of each item, in the same order. */
export function buildInvoice(order: Order, items: OrderItem[], details: GstDetails[]): InvoiceData {
  const sellerCode = BUSINESS.gstin.slice(0, 2);
  const sellerState = Object.keys(STATE_CODES).find((s) => STATE_CODES[s] === sellerCode) ?? "";
  const buyerState = findState(order.state) ?? order.state;
  const interState = buyerState !== sellerState;
  const line = (description: string, grossPaise: number, rate: number, goods?: { hsn: string; item: OrderItem }): InvoiceLine => ({
    description,
    hsn: goods?.hsn ?? "",
    rate,
    quantity: goods?.item.quantity ?? null,
    unitPricePaise: goods?.item.unit_price_paise ?? null,
    ...splitTax(grossPaise, rate, interState),
    totalPaise: grossPaise,
  });

  const goods = items.map((item, i) =>
    line(`${item.name}${item.variant_name ? ` (${item.variant_name})` : ""}`, item.unit_price_paise * item.quantity, details[i].rate, { hsn: details[i].hsn, item }),
  );
  const extra = (label: string, paise: number) =>
    paise <= 0 ? [] : GST_ON_DELIVERY ? shareByRate(paise, goods).map((s, _, all) => line(all.length > 1 ? `${label} (share of the ${s.rate}% items)` : label, s.paise, s.rate)) : [line(label, paise, 0)];
  const lines = [...goods, ...extra("Delivery", order.shipping_paise), ...extra("Cash on delivery fee", order.cod_fee_paise)];
  const sum = (k: "taxablePaise" | "cgstPaise" | "sgstPaise" | "igstPaise" | "totalPaise") => lines.reduce((s, l) => s + l[k], 0);

  return {
    seller: {
      name: businessName(), owner: BUSINESS.owner, address: BUSINESS.address, state: sellerState, stateCode: sellerCode,
      gstin: BUSINESS.gstin, email: BUSINESS.email, phone: BUSINESS.phone,
    },
    buyer: {
      name: order.shipping_name,
      address: [order.address_line1, order.address_line2, `${order.city}, ${order.state} ${order.pincode}`].filter((x): x is string => Boolean(x)),
      phone: order.phone,
      state: buyerState,
      stateCode: STATE_CODES[buyerState] ?? "",
    },
    orderNumber: order.order_number,
    orderDate: order.created_at,
    payment: order.payment_method,
    interState,
    lines,
    totals: {
      taxablePaise: sum("taxablePaise"), cgstPaise: sum("cgstPaise"), sgstPaise: sum("sgstPaise"),
      igstPaise: sum("igstPaise"), totalPaise: sum("totalPaise"),
    },
  };
}
