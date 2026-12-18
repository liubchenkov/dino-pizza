import type { ProductVariant } from "../productDetails.types";

export function findVariant(
  variants: ProductVariant[],
  size: string,
  crust: string | null,
): ProductVariant | undefined {
  return variants.find(
    (variant) => variant.size === size && variant.crust === crust,
  );
}
