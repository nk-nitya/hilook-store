import { describe, expect, it } from "vitest";
import { BUSINESS } from "./business";

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** The last character of a GST number is worked out from the first 14, so this catches typing mistakes. */
function checkCharacter(gstin: string) {
  let sum = 0;
  [...gstin.slice(0, 14)].forEach((c, i) => {
    const n = CHARS.indexOf(c) * (i % 2 ? 2 : 1);
    sum += Math.floor(n / 36) + (n % 36);
  });
  return CHARS[(36 - (sum % 36)) % 36];
}

describe("GST number", () => {
  it("is empty or correctly typed", () => {
    if (!BUSINESS.gstin) return;
    expect(BUSINESS.gstin).toMatch(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/);
    expect(BUSINESS.gstin[14]).toBe(checkCharacter(BUSINESS.gstin));
  });
});
