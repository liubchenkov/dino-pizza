import type { ProductVariant } from "../productDetails.types";

export function getVariantSizes(variants: ProductVariant[]): string[] {
  return [...new Set(variants.map((variant) => variant.size))];
}
