import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getCapturedPayment } from "./razorpay";

const payment = (status: string, extra = {}) => ({ id: "pay_1", order_id: "order_1", amount: 5000, currency: "INR", status, ...extra });
const reply = (...bodies: object[]) => {
  const f = vi.fn();
  for (const b of bodies) f.mockResolvedValueOnce(new Response(JSON.stringify(b)));
  vi.stubGlobal("fetch", f);
  return f;
};

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_RAZORPAY_KEY_ID", "key");
  vi.stubEnv("RAZORPAY_KEY_SECRET", "secret");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("accepts a collected payment", async () => {
  reply(payment("captured"));
  expect((await getCapturedPayment("pay_1", "order_1"))?.amount).toBe(5000);
});
it("collects a payment that is only approved", async () => {
  const f = reply(payment("authorized"), payment("captured"));
  expect((await getCapturedPayment("pay_1", "order_1"))?.status).toBe("captured");
  expect(f.mock.calls[1][0]).toMatch(/pay_1\/capture$/);
  expect(JSON.parse(f.mock.calls[1][1].body)).toEqual({ amount: 5000, currency: "INR" });
});
it.each(["created", "failed", "refunded"])("does not accept a %s payment", async (s) => {
  reply(payment(s));
  expect(await getCapturedPayment("pay_1", "order_1")).toBeNull();
});
it("refuses a payment for another order", async () => {
  reply(payment("captured", { order_id: "order_2" }));
  await expect(getCapturedPayment("pay_1", "order_1")).rejects.toThrow();
});
it("fails when Razorpay cannot be reached", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("no", { status: 500 })));
  await expect(getCapturedPayment("pay_1", "order_1")).rejects.toThrow();
});
