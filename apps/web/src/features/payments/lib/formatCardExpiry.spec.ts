import { describe, expect, it } from "vitest";

import { formatCardExpiry } from "./formatCardExpiry";

describe("formatCardExpiry", () => {
  it("pads the month and keeps the last two digits of the year", () => {
    expect(formatCardExpiry(3, 2030)).toBe("03/30");
  });

  it("keeps a two-digit month as it is", () => {
    expect(formatCardExpiry(12, 2031)).toBe("12/31");
  });
});
