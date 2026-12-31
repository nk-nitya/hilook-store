import { describe, expect, it } from "vitest";
import { chargeableGrams, parcelFor } from "./parcel";

describe("parcel size", () => {
  it("uses a small packet for earrings, not a 0.8 kg box", () => {
    expect(parcelFor(50)).toEqual({ length: 15, breadth: 10, height: 5 });
    expect(chargeableGrams(50)).toBe(150);
  });

  it("keeps the real weight when it is higher than the size", () => {
    expect(chargeableGrams(800)).toBe(800);
  });

  it("never charges less than the weight, and stays close to it", () => {
    for (let g = 10; g <= 20_000; g += 10) {
      const charged = chargeableGrams(g);
      expect(charged).toBeGreaterThanOrEqual(g);
      expect(charged).toBeLessThanOrEqual(Math.max(150, g * 1.8));
    }
  });
});
