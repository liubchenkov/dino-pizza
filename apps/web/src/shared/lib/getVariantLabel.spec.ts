import { describe, expect, it } from "vitest";

import { getVariantLabel } from "./getVariantLabel";

describe("getVariantLabel", () => {
  it("shows a pizza variant as its size and crust", () => {
    expect(getVariantLabel("large", "crust_thin")).toBe("30 см, тонкое тесто");
  });

  it("shows a variant without a crust as its size only", () => {
    expect(getVariantLabel("pieces_6", null)).toBe("6 шт");
  });
});
