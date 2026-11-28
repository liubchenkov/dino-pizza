"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { formatPrice } from "@/shared/lib/formatPrice";
import { buttonVariants } from "@/shared/ui/button";
import {
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { Text } from "@/shared/ui/text";

import type { Cart } from "../cart.types";
import { CartItemRow } from "./CartItemRow";

type CartDrawerProps = {
  cart: Cart | undefined;
  /** Closes the drawer: Next keeps the left page (and an open drawer) in <Activity>. */
  onCheckout: () => void;
};

/** The content of the cart drawer: CartButton opens it. */
export function CartDrawer({ cart, onCheckout }: CartDrawerProps) {
  if (!cart || cart.items.length === 0) {
    return (
      <DrawerContent>
        <DrawerHeader className="p-6 pb-2">
          <DrawerTitle className="text-2xl font-bold">Корзина</DrawerTitle>
          <DrawerDescription>Добавьте пиццу из меню</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-1 items-center justify-center p-6">
          <Text className="text-muted-foreground">Корзина пуста</Text>
        </div>
      </DrawerContent>
    );
  }

  return (
    <DrawerContent>
      <DrawerHeader className="p-6 pb-2">
        <DrawerTitle className="text-2xl font-bold">Корзина</DrawerTitle>
        <DrawerDescription>Товаров: {cart.totalQuantity}</DrawerDescription>
      </DrawerHeader>

      <ul className="flex-1 divide-y overflow-y-auto px-6">
        {cart.items.map((item) => (
          <CartItemRow key={item.id} item={item} />
        ))}
      </ul>

      <DrawerFooter className="border-t p-6">
        <div className="flex items-center justify-between">
          <Text weight="semibold">Итого</Text>
          <Text size="lg" weight="semibold" className="tabular-nums">
            {formatPrice(cart.totalPrice)}
          </Text>
        </div>
        <Link
          href={ROUTES.checkout}
          onClick={onCheckout}
          className={buttonVariants({ className: "h-12 w-full text-base" })}
        >
          Оформить заказ
        </Link>
      </DrawerFooter>
    </DrawerContent>
  );
}
