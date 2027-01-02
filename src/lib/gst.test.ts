import { describe, expect, it } from "vitest";
import { buildInvoice, findState, splitTax, STATE_CODES } from "@/lib/gst";
import { INDIAN_STATES } from "@/lib/states";
import type { Order, OrderItem } from "@/lib/types";

const order = (o: Partial<Order>) =>
  ({ order_number: "HL1", created_at: "2027-01-01T00:00:00Z", payment_method: "cod", shipping_name: "Asha", address_line1: "1 Road", address_line2: null, city: "Meerut", state: "Uttar Pradesh", pincode: "250103", phone: "9", shipping_paise: 0, cod_fee_paise: 0, ...o }) as Order;
const item = (name: string, unit: number, quantity = 1) => ({ name, variant_name: null, unit_price_paise: unit, quantity }) as OrderItem;

describe("GST invoice", () => {
  it("knows a code for every state at checkout", () => {
    expect(INDIAN_STATES.filter((s) => !STATE_CODES[s])).toEqual([]);
    expect(new Set(Object.values(STATE_CODES)).size).toBe(INDIAN_STATES.length);
    expect(findState(" uttar  PRADESH ")).toBe("Uttar Pradesh");
    expect(findState("UP")).toBeUndefined();
  });

  it("takes the tax out of a price that includes it", () => {
    expect(splitTax(10300, 3, true)).toEqual({ taxablePaise: 10000, cgstPaise: 0, sgstPaise: 0, igstPaise: 300 });
    expect(splitTax(10500, 5, false)).toEqual({ taxablePaise: 10000, cgstPaise: 250, sgstPaise: 250, igstPaise: 0 });
    expect(splitTax(7900, 0, false).taxablePaise).toBe(7900);
  });

  it("charges CGST and SGST inside Uttar Pradesh, and IGST elsewhere", () => {
    const d = [{ hsn: "7117", rate: 3 }];
    const near = buildInvoice(order({ state: "uttar pradesh" }), [item("Earrings", 10300)], d);
    const far = buildInvoice(order({ state: "Delhi" }), [item("Earrings", 10300)], d);
    expect(near.totals).toMatchObject({ cgstPaise: 150, sgstPaise: 150, igstPaise: 0 });
    expect(far.totals).toMatchObject({ cgstPaise: 0, sgstPaise: 0, igstPaise: 300 });
    expect(near.seller).toMatchObject({ state: "Uttar Pradesh", stateCode: "09" });
    expect(far.buyer.stateCode).toBe("07");
  });

  it("shares delivery between the rates and always adds up to what was paid", () => {
    for (const state of ["Uttar Pradesh", "Kerala"]) {
      for (const shipping of [7900, 7901, 33, 1]) {
        const inv = buildInvoice(
          order({ state, shipping_paise: shipping, cod_fee_paise: 4999 }),
          [item("Earrings", 7999, 3), item("Saree", 149933)],
          [{ hsn: "7117", rate: 3 }, { hsn: "5407", rate: 5 }],
        );
        const t = inv.totals;
        expect(t.totalPaise).toBe(7999 * 3 + 149933 + shipping + 4999);
        expect(t.taxablePaise + t.cgstPaise + t.sgstPaise + t.igstPaise).toBe(t.totalPaise);
        expect(t.cgstPaise).toBe(t.sgstPaise);
        expect(inv.lines.filter((l) => l.description.startsWith("Delivery")).map((l) => l.rate)).toEqual([3, 5]);
      }
    }
  });
});
