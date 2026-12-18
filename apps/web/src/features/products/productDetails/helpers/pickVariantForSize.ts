import type { ProductVariant } from "../productDetails.types";
import { findVariant } from "./findVariant";

export function pickVariantForSize(
  variants: ProductVariant[],
  size: string,
  preferredCrust: string | null,
): ProductVariant | undefined {
  return (
    findVariant(variants, size, preferredCrust) ??
    variants.find((variant) => variant.size === size)
  );
}
