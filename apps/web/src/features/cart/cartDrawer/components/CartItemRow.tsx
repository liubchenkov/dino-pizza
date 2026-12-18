"use client";

import type { CartItem } from "../../cart.types";
import { CartItemImage } from "../../components/CartItemImage";
import { CartItemInfo } from "../../components/CartItemInfo";
import { CartItemPrice } from "../../components/CartItemPrice";
import { CartItemQuantity } from "../../components/CartItemQuantity";
import { CartItemRemoveButton } from "../../components/CartItemRemoveButton";
import { useCartItemRow } from "../../hooks/useCartItemRow";

type CartItemRowProps = {
  item: CartItem;
};

export function CartItemRow({ item }: CartItemRowProps) {
  const { state, functions } = useCartItemRow({ item });

  return (
    <li className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <CartItemImage item={item} />
        <CartItemInfo item={item} />
        <CartItemRemoveButton
          item={item}
          disabled={state.pending}
          onRemove={functions.remove}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <CartItemPrice item={item} />
        <CartItemQuantity
          quantity={item.quantity}
          canDecrease={state.canDecrease}
          canIncrease={state.canIncrease}
          onDecrease={functions.decrease}
          onIncrease={functions.increase}
        />
      </div>
    </li>
  );
}
