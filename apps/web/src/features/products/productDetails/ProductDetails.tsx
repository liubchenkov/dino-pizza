"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { PizzaImage } from "./components/PizzaImage";
import { ProductOptionTabs } from "./components/ProductOptionTabs";
import {
  PIZZA_CATEGORY,
  PRODUCT_DETAILS_TITLE_ID,
} from "./productDetails.constants";
import type { ProductVariant } from "./productDetails.types";
import {
  type UseProductDetailsParams,
  useProductDetails,
} from "./useProductDetails";

interface ProductDetailsProps extends UseProductDetailsParams {
  renderAction: (
    variant: ProductVariant,
    onAdded: (() => void) | undefined,
  ) => ReactNode;
}

export function ProductDetails({
  product,
  closeOnAdd,
  renderAction,
}: ProductDetailsProps) {
  const { state, functions } = useProductDetails({ product, closeOnAdd });

  return (
    <div className="grid md:h-152.5 md:grid-cols-[1fr_22rem]">
      <div className="relative aspect-square md:aspect-auto">
        {product.category === PIZZA_CATEGORY ? (
          <PizzaImage
            src={state.selectedVariant.img}
            alt={product.name}
            size={state.selectedVariant.size}
          />
        ) : (
          <Image
            src={state.selectedVariant.img}
            alt={product.name}
            fill
            sizes="(min-width: 768px) 520px, 100vw"
            className="object-contain p-8"
          />
        )}
      </div>

      <div className="flex min-h-0 flex-col gap-6 p-6 md:pl-0">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          <div className="flex flex-col gap-2">
            <Heading
              as="h2"
              size={3}
              weight="bold"
              id={PRODUCT_DETAILS_TITLE_ID}
              className="pr-8"
            >
              {product.name}
            </Heading>
            <Text size="sm" className="text-muted-foreground">
              {state.variantLabel}
            </Text>
            <Text size="sm">{product.description}</Text>
          </div>

          <ProductOptionTabs
            label="Размер"
            options={state.sizeOptions}
            value={state.selectedVariant.size}
            onValueChange={functions.selectSize}
          />

          {state.crustOptions.length > 0 && (
            <ProductOptionTabs
              label="Тесто"
              options={state.crustOptions}
              value={state.selectedVariant.crust}
              onValueChange={functions.selectCrust}
            />
          )}
        </div>

        {renderAction(state.selectedVariant, functions.onAdded)}
      </div>
    </div>
  );
}
