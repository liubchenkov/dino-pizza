import { describe, expect, it } from "vitest";

import { getVisibleCategoryId } from "./getVisibleCategoryId";

const positions = [
  { id: "pizzas", top: -500 },
  { id: "wraps", top: 120 },
  { id: "sauces", top: 700 },
];

describe("getVisibleCategoryId", () => {
  it("returns the last category that reached the activation line", () => {
    expect(
      getVisibleCategoryId({
        positions,
        activationLine: 120,
        isPageEnd: false,
      }),
    ).toBe("wraps");
  });

  it("keeps the previous category until the next one reaches the line", () => {
    expect(
      getVisibleCategoryId({
        positions,
        activationLine: 119,
        isPageEnd: false,
      }),
    ).toBe("pizzas");
  });

  it("returns the first category above the menu", () => {
    expect(
      getVisibleCategoryId({
        positions: [{ id: "pizzas", top: 300 }],
        activationLine: 120,
        isPageEnd: false,
      }),
    ).toBe("pizzas");
  });

  it("returns the last category at the end of the page", () => {
    expect(
      getVisibleCategoryId({ positions, activationLine: 120, isPageEnd: true }),
    ).toBe("sauces");
  });

  it("returns undefined without categories", () => {
    expect(
      getVisibleCategoryId({
        positions: [],
        activationLine: 120,
        isPageEnd: false,
      }),
    ).toBeUndefined();
  });
});
