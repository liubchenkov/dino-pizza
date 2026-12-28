import { describe, expect, it } from "vitest";

import type { ProductVariant } from "../productDetails.types";
import { findVariant } from "./findVariant";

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

const portion: ProductVariant = {
  id: "portion",
  size: "portion",
  crust: null,
  price: 1999,
  img: "https://cdn.example.com/portion.png",
};

describe("findVariant", () => {
  it("finds the variant with the size and crust", () => {
    expect(findVariant(pizzaVariants, "medium", "crust_thin")).toBe(mediumThin);
  });

  it("finds nothing for a combination that does not exist", () => {
    expect(findVariant(pizzaVariants, "small", "crust_thin")).toBeUndefined();
  });

  it("finds a variant without a crust by a null crust", () => {
    expect(findVariant([portion], "portion", null)).toBe(portion);
  });
});
