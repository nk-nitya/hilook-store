import { afterEach, describe, expect, it, vi } from "vitest";
import { env } from "./env";

afterEach(() => vi.unstubAllEnvs());

describe("shopOpen", () => {
  it("stays closed unless SHOP_OPEN is true", () => {
    for (const v of ["", "false", "yes", "1"]) {
      vi.stubEnv("SHOP_OPEN", v);
      expect(env.shopOpen()).toBe(false);
    }
  });
  it("opens with true, whatever the case or spaces", () => {
    for (const v of ["true", "TRUE", " true "]) {
      vi.stubEnv("SHOP_OPEN", v);
      expect(env.shopOpen()).toBe(true);
    }
  });
});
