import { describe, expect, it } from "vitest";

import type { ProductVariant } from "../productDetails.types";
import { getVariantCrusts } from "./getVariantCrusts";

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

describe("getVariantCrusts", () => {
  it("lists every crust once, in the order of the variants", () => {
    expect(getVariantCrusts(pizzaVariants)).toEqual([
      "crust_traditional",
      "crust_thin",
    ]);
  });

  it("returns no crusts for a product without them", () => {
    expect(getVariantCrusts([portion])).toEqual([]);
  });
});
