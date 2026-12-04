import { describe, expect, it } from "vitest";

import { formatItemCount } from "./formatItemCount";

describe("formatItemCount", () => {
  it("agrees the word with the number", () => {
    expect(formatItemCount(1)).toBe("1 товар");
    expect(formatItemCount(2)).toBe("2 товара");
    expect(formatItemCount(5)).toBe("5 товаров");
  });

  it("follows the last digits, not the whole number", () => {
    expect(formatItemCount(11)).toBe("11 товаров");
    expect(formatItemCount(21)).toBe("21 товар");
    expect(formatItemCount(24)).toBe("24 товара");
  });
});
