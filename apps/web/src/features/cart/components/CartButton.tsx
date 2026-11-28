"use client";

import { ShoppingBasket } from "lucide-react";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Drawer, DrawerTrigger } from "@/shared/ui/drawer";

import { useCartButton } from "../hooks/useCartButton";
import { CartDrawer } from "./CartDrawer";

export function CartButton() {
  const { state, functions } = useCartButton();

  return (
    <Drawer
      swipeDirection="right"
      open={state.open}
      onOpenChange={functions.onOpenChange}
    >
      <DrawerTrigger render={<Button className="h-13 gap-2 px-6" />}>
        <ShoppingBasket />
        {formatPrice(state.totalPrice)}
      </DrawerTrigger>
      <CartDrawer cart={state.cart} onCheckout={functions.onCheckout} />
    </Drawer>
  );
}
