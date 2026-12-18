"use client";

import Link from "next/link";
import { Fragment } from "react";

import { ROUTES } from "@/shared/config/routes.config";
import { formatItemCount } from "@/shared/lib/formatItemCount";
import { formatPrice } from "@/shared/lib/formatPrice";
import { buttonVariants } from "@/shared/ui/button";
import { DrawerContent } from "@/shared/ui/drawer";
import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

import type { Cart } from "../../cart.types";
import { CartDrawerHeader } from "./CartDrawerHeader";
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
        <div className="flex flex-col gap-2 text-muted-foreground">
          <div className="flex items-center justify-between">
            <Text size="sm">{formatItemCount(cart.totalQuantity)}</Text>
            <Text size="sm" className="tabular-nums">
              {formatPrice(cart.totalPrice)}
            </Text>
          </div>
          <div className="flex items-center justify-between">
            <Text size="sm">Доставка</Text>
            <Text size="sm">Бесплатно</Text>
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <Text weight="semibold">Итого</Text>
          <span
            aria-hidden
            className="flex-1 border-b border-dashed border-border"
          />
          <Text weight="bold" className="tabular-nums">
            {formatPrice(cart.totalPrice)}
          </Text>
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
