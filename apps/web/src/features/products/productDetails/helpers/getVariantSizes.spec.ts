import { describe, expect, it } from "vitest";

import type { ProductVariant } from "../productDetails.types";
import { getVariantSizes } from "./getVariantSizes";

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

describe("getVariantSizes", () => {
  it("lists every size once, in the order of the variants", () => {
    expect(getVariantSizes(pizzaVariants)).toEqual(["small", "medium"]);
  });
});
