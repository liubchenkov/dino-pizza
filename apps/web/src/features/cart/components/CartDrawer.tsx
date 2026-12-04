"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { ROUTES } from "@/shared/config/routes.config";
import { formatItemCount } from "@/shared/lib/formatItemCount";
import { formatPrice } from "@/shared/lib/formatPrice";
import { buttonVariants } from "@/shared/ui/button";
import { DrawerClose, DrawerContent, DrawerTitle } from "@/shared/ui/drawer";
import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

import type { Cart } from "../cart.types";
import { CartItemRow } from "./CartItemRow";

type CartDrawerProps = {
  cart: Cart | undefined;
  onCheckout: () => void;
};

export function CartDrawer({ cart, onCheckout }: CartDrawerProps) {
  if (!cart || cart.items.length === 0) {
    return (
      <DrawerContent>
        <div className="flex flex-1 flex-col gap-6 p-6">
          <CartDrawerHeader />
          <div className="flex flex-1 items-center justify-center">
            <Text className="text-muted-foreground">Корзина пуста</Text>
          </div>
        </div>
      </DrawerContent>
    );
  }

  return (
    <DrawerContent>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        <CartDrawerHeader />

        <ul className="flex flex-col gap-4">
          {cart.items.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 && (
                <li aria-hidden>
                  <Separator />
                </li>
              )}
              <CartItemRow item={item} />
            </Fragment>
          ))}
        </ul>
      </div>

      <div className="flex shrink-0 flex-col gap-4 bg-background p-6 shadow-[0_-1px_47.3px_0_rgba(0,0,0,0.06)]">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Text weight="medium">{formatItemCount(cart.totalQuantity)}</Text>
            <Text weight="medium" className="tabular-nums">
              {formatPrice(cart.totalPrice)}
            </Text>
          </div>
          <div className="flex items-center justify-between">
            <Text weight="medium">Доставка</Text>
            <Text weight="medium">Бесплатно</Text>
          </div>
        </div>

        <Link
          href={ROUTES.checkout}
          onClick={onCheckout}
          className={buttonVariants({ className: "h-13 w-full px-6" })}
        >
          Перейти к оформлению заказа
        </Link>
      </div>
    </DrawerContent>
  );
}

function CartDrawerHeader() {
  return (
    <div className="flex items-center gap-2 pb-3">
      <DrawerTitle className="flex-1 text-2xl leading-8 font-bold">
        Корзина
      </DrawerTitle>
      <DrawerClose
        aria-label="Закрыть корзину"
        className="flex size-6 shrink-0 items-center justify-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <X className="size-6" />
      </DrawerClose>
    </div>
  );
}
