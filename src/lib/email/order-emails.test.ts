import { describe, expect, it } from "vitest";
import type { Order, OrderItem } from "@/lib/types";
import { customerEmail, ownerEmail } from "./order-emails";

const shop = { name: "Hilook Overseas", siteUrl: "https://shop.test", email: "shop@shop.test", phone: "+91 00000 00000" };
const order = {
  id: "11111111-1111-4111-8111-111111111111", order_number: "HL1002", user_id: "u1", email: "asha@example.com", phone: "9876543210",
  status: "paid", payment_method: "razorpay", subtotal_paise: 37800, shipping_paise: 7900, cod_fee_paise: 0, total_paise: 45700,
  shipping_name: "Asha <script>alert(1)</script>", address_line1: "12 MG Road", address_line2: null, city: "Pune", state: "Maharashtra",
  pincode: "411001", awb_code: null, courier_name: null,
} as unknown as Order;
const items = [{ name: "Red & Turquoise Earrings", variant_name: null, quantity: 2, unit_price_paise: 18900 }] as OrderItem[];

describe("order emails", () => {
  it("confirms a paid order with the total and a link", () => {
    const m = customerEmail("confirmed", order, items, shop);
    expect(m.subject).toBe("Your order #HL1002 is confirmed");
    expect(m.text).toContain("We have received your payment of ₹457.");
    expect(m.text).toContain("https://shop.test/account/orders/11111111-1111-4111-8111-111111111111");
  });

  it("never lets customer text become HTML", () => {
    for (const m of [customerEmail("confirmed", order, items, shop), ownerEmail("new_order", order, items, shop)]) {
      expect(m.html).not.toContain("<script>");
      expect(m.html).toContain("Red &amp; Turquoise Earrings");
    }
  });

  it("asks for cash, not a refund, on cash on delivery orders", () => {
    const cod = { ...order, payment_method: "cod", cod_fee_paise: 4900, total_paise: 50600 } as Order;
    expect(customerEmail("confirmed", cod, items, shop).text).toContain("keep ₹506 ready");
    expect(customerEmail("cancelled", cod, items, shop).text).not.toContain("refund");
  });

  it("gives WhatsApp customers no link to an account they do not have", () => {
    const wa = { ...order, user_id: null, source: "whatsapp" } as Order;
    expect(customerEmail("shipped", { ...wa, awb_code: "AWB9", courier_name: "Delhivery" }, items, shop).text).not.toContain("/account/orders");
    expect(ownerEmail("new_order", wa, items, shop).text).toContain("It came from WhatsApp.");
  });
});
