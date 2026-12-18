"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { getCrustLabel } from "@/shared/lib/getCrustLabel";
import { getSizeLabel } from "@/shared/lib/getSizeLabel";
import { getVariantLabel } from "@/shared/lib/getVariantLabel";

import { findVariant } from "./helpers/findVariant";
import { getVariantCrusts } from "./helpers/getVariantCrusts";
import { getVariantSizes } from "./helpers/getVariantSizes";
import { pickVariantForSize } from "./helpers/pickVariantForSize";
import type {
  ProductOption,
  ProductWithVariants,
} from "./productDetails.types";

export interface UseProductDetailsParams {
  product: ProductWithVariants;
  closeOnAdd: boolean;
}

export function useProductDetails({
  product,
  closeOnAdd,
}: UseProductDetailsParams) {
  const router = useRouter();
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);

  const sizeOptions: ProductOption[] = getVariantSizes(product.variants).map(
    (size) => ({ value: size, label: getSizeLabel(size), isAvailable: true }),
  );
  const crustOptions: ProductOption[] = getVariantCrusts(product.variants).map(
    (crust) => ({
      value: crust,
      label: getCrustLabel(crust),
      isAvailable:
        findVariant(product.variants, selectedVariant.size, crust) !==
        undefined,
    }),
  );

  const selectSize = (size: string) => {
    const variant = pickVariantForSize(
      product.variants,
      size,
      selectedVariant.crust,
    );
    if (variant) {
      setSelectedVariant(variant);
    }
  };

  const selectCrust = (crust: string) => {
    const variant = findVariant(product.variants, selectedVariant.size, crust);
    if (variant) {
      setSelectedVariant(variant);
    }
  };

  return {
    state: {
      selectedVariant,
      variantLabel: getVariantLabel(
        selectedVariant.size,
        selectedVariant.crust,
      ),
      sizeOptions,
      crustOptions,
    },
    functions: {
      selectSize,
      selectCrust,
      onAdded: closeOnAdd ? () => router.back() : undefined,
    },
  };
}
