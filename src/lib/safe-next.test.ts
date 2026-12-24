import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps pages on this website", () => {
    expect(safeNext("/checkout")).toBe("/checkout");
    expect(safeNext("/account/orders/1?placed=1#top")).toBe("/account/orders/1?placed=1#top");
  });
  it.each(["//evil.com", "/\\evil.com", "/\t/evil.com", "/\n/evil.com", "/.//evil.com", "https://evil.com", "javascript:alert(1)", "", null, undefined, ["/x"]])(
    "sends %j to the account page",
    (v) => expect(safeNext(v)).toBe("/account"),
  );
});
