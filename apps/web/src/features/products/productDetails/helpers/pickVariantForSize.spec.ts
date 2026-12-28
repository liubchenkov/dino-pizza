import { describe, expect, it } from "vitest";

import type { ProductVariant } from "../productDetails.types";
import { pickVariantForSize } from "./pickVariantForSize";

const smallTraditional: ProductVariant = {
  id: "small-traditional",
  size: "small",
  crust: "crust_traditional",
  price: 2999,
  img: "https://cdn.example.com/small-traditional.png",
};
const mediumTraditional: ProductVariant = {
  id: "medium-traditional",
  size: "medium",
  crust: "crust_traditional",
  price: 4499,
  img: "https://cdn.example.com/medium-traditional.png",
};
const mediumThin: ProductVariant = {
  id: "medium-thin",
  size: "medium",
  crust: "crust_thin",
  price: 4499,
  img: "https://cdn.example.com/medium-thin.png",
};
const pizzaVariants = [smallTraditional, mediumTraditional, mediumThin];

describe("pickVariantForSize", () => {
  it("keeps the preferred crust when the size has it", () => {
    expect(pickVariantForSize(pizzaVariants, "medium", "crust_thin")).toBe(
      mediumThin,
    );
  });

  it("falls back to the first crust of the size when the preferred one is missing", () => {
    expect(pickVariantForSize(pizzaVariants, "small", "crust_thin")).toBe(
      smallTraditional,
    );
  });

  it("finds nothing for an unknown size", () => {
    expect(
      pickVariantForSize(pizzaVariants, "xlarge", "crust_thin"),
    ).toBeUndefined();
  });
});
