import { Fragment } from "react";

import { type CartItem, CartItemInlineRow } from "@/features/cart";
import { Separator } from "@/shared/ui/separator";

type CheckoutItemsProps = {
  items: CartItem[];
};

export function CheckoutItems({ items }: CheckoutItemsProps) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {index > 0 && (
            <li aria-hidden>
              <Separator />
            </li>
          )}
          <CartItemInlineRow item={item} />
        </Fragment>
      ))}
    </ul>
  );
}
