"use client";

import { BasketIcon } from "@phosphor-icons/react/ssr";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Drawer, DrawerTrigger } from "@/shared/ui/drawer";

import { CartDrawer } from "./components/CartDrawer";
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
      <CartDrawer cart={state.cart} onCheckout={functions.onCheckout} />
    </Drawer>
  );
}
