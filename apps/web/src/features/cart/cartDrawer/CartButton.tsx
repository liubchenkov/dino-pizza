"use client";

import { BasketIcon } from "@phosphor-icons/react/ssr";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/shared/ui/drawer";
import { LoaderGate } from "@/shared/ui/loader-gate";

import { CartDrawerContent } from "./components/CartDrawerContent";
import { CartDrawerEmpty } from "./components/CartDrawerEmpty";
import { CartDrawerSkeleton } from "./components/CartDrawerSkeleton";
import { useCartButton } from "./useCartButton";

export function CartButton() {
  const { state, functions } = useCartButton();

  return (
    <Drawer
      swipeDirection="right"
      open={state.open}
      onOpenChange={functions.onOpenChange}
    >
      <DrawerTrigger
        render={
          <Button className="h-12 px-5 text-base font-semibold tabular-nums [&_svg:not([class*='size-'])]:size-5" />
        }
      >
        <BasketIcon weight="fill" />
        {formatPrice(state.totalPrice)}
      </DrawerTrigger>
      <DrawerContent>
        <LoaderGate isLoading={state.isLoading} loader={<CartDrawerSkeleton />}>
          {state.cart && !state.isEmpty ? (
            <CartDrawerContent
              cart={state.cart}
              onCheckout={functions.onCheckout}
            />
          ) : (
            <CartDrawerEmpty />
          )}
        </LoaderGate>
      </DrawerContent>
    </Drawer>
  );
}
