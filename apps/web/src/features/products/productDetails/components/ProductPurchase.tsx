"use client";

import { CartAddButton } from "@/features/cart";

import { ProductDetails } from "../ProductDetails";
import type { ProductWithVariants } from "../productDetails.types";

type ProductPurchaseProps = {
  product: ProductWithVariants;
  closeOnAdd: boolean;
};

export function ProductPurchase({ product, closeOnAdd }: ProductPurchaseProps) {
  return (
    <ProductDetails
      product={product}
      closeOnAdd={closeOnAdd}
      renderAction={(variant, onAdded) => (
        <CartAddButton
          variantId={variant.id}
          price={variant.price}
          onAdded={onAdded}
        />
      )}
    />
  );
}
