import type { ProductVariant } from "../productDetails.types";

export function getVariantCrusts(variants: ProductVariant[]): string[] {
  return [
    ...new Set(
      variants.flatMap((variant) =>
        variant.crust === null ? [] : [variant.crust],
      ),
    ),
  ];
}
