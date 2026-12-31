import { afterEach, describe, expect, it, vi } from "vitest";

const order = { id: "o1", order_number: "HL1", user_id: "u1", email: "asha@example.com", phone: "1", payment_method: "cod", subtotal_paise: 100, shipping_paise: 0, cod_fee_paise: 0, total_paise: 100, shipping_name: "A", address_line1: "B", address_line2: null, city: "C", state: "D", pincode: "411001" };
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      select: () => ({ eq: () => (table === "orders" ? { maybeSingle: async () => ({ data: order }) } : Promise.resolve({ data: [] })) }),
    }),
  }),
}));
import { notifyOrder } from "./send";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("notifyOrder", () => {
  it("sends nothing until the Brevo key is set", async () => {
    vi.stubEnv("BREVO_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await notifyOrder("o1", { customer: "confirmed", owner: "new_order" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("emails the customer and the owner, and survives a Brevo failure", async () => {
    vi.stubEnv("BREVO_API_KEY", "test-key");
    vi.stubEnv("ORDER_ALERT_EMAIL", "owner@example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response("no", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);
    await notifyOrder("o1", { customer: "confirmed", owner: "new_order" });
    const to = fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init.body)).to[0].email);
    expect(to.sort()).toEqual(["asha@example.com", "owner@example.com"]);
  });
});
