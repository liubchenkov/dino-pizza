import { describe, expect, it } from "vitest";

import { formatOrderDate } from "./formatOrderDate";

describe("formatOrderDate", () => {
  it("writes the month as a word in the genitive", () => {
    expect(formatOrderDate(new Date(2026, 6, 12))).toBe("12 июля 2026 г.");
  });
});
