"use client";

import type { CartItem } from "../cart.types";
import { useCartItemRow } from "../hooks/useCartItemRow";
import { CartItemImage } from "./CartItemImage";
import { CartItemInfo } from "./CartItemInfo";
import { CartItemPrice } from "./CartItemPrice";
import { CartItemQuantity } from "./CartItemQuantity";
import { CartItemRemoveButton } from "./CartItemRemoveButton";

type CartItemInlineRowProps = {
  item: CartItem;
};

export function CartItemInlineRow({ item }: CartItemInlineRowProps) {
  const { state, functions } = useCartItemRow({ item });

  return (
    <li className="flex items-center gap-4">
      <CartItemImage item={item} />
      <CartItemInfo item={item} />
      <CartItemQuantity
        quantity={item.quantity}
        canDecrease={state.canDecrease}
        canIncrease={state.canIncrease}
        onDecrease={functions.decrease}
        onIncrease={functions.increase}
      />
      <CartItemPrice item={item} className="w-20 shrink-0 text-right" />
      <CartItemRemoveButton
        item={item}
        disabled={state.pending}
        onRemove={functions.remove}
      />
    </li>
  );
}
