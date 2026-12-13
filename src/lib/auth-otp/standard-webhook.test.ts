import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyStandardWebhook } from "./standard-webhook";

const rawKey = crypto.randomBytes(24);
const secret = `v1,whsec_${rawKey.toString("base64")}`;
const body = JSON.stringify({ user: { phone: "919876543210" }, sms: { otp: "123456" } });
const now = 1_800_000_000;

function sign(id: string, ts: number, payload: string, key = rawKey) {
  return `v1,${crypto.createHmac("sha256", key).update(`${id}.${ts}.${payload}`).digest("base64")}`;
}

describe("verifyStandardWebhook", () => {
  it("accepts a correct signature", () => {
    const h = { id: "msg_1", timestamp: String(now), signature: sign("msg_1", now, body) };
    expect(verifyStandardWebhook(body, h, secret, now)).toBe(true);
  });

  it("accepts when one of several signatures matches", () => {
    const h = { id: "msg_1", timestamp: String(now), signature: `v1,AAAA ${sign("msg_1", now, body)}` };
    expect(verifyStandardWebhook(body, h, secret, now)).toBe(true);
  });

  it("rejects a changed body, a wrong key and old requests", () => {
    const sig = sign("msg_1", now, body);
    expect(verifyStandardWebhook(body.replace("123456", "000000"), { id: "msg_1", timestamp: String(now), signature: sig }, secret, now)).toBe(false);
    expect(verifyStandardWebhook(body, { id: "msg_1", timestamp: String(now), signature: sign("msg_1", now, body, crypto.randomBytes(24)) }, secret, now)).toBe(false);
    expect(verifyStandardWebhook(body, { id: "msg_1", timestamp: String(now), signature: sig }, secret, now + 600)).toBe(false);
    expect(verifyStandardWebhook(body, { id: null, timestamp: String(now), signature: sig }, secret, now)).toBe(false);
  });
});
