"use client";

import { CART_ITEM_MAX_QUANTITY } from "../cart.constants";
import type { CartItem } from "../cart.types";
import { useRemoveCartItem } from "./useRemoveCartItem";
import { useUpdateCartItem } from "./useUpdateCartItem";

interface UseCartItemRowParams {
  item: CartItem;
}

export function useCartItemRow({ item }: UseCartItemRowParams) {
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  // PATCH sends an absolute quantity computed from the cached one: blocking
  // the row until the answer arrives keeps fast clicks from overwriting
  // each other.
  const pending = update.state.pending || remove.state.pending;

  const setQuantity = (quantity: number) =>
    update.functions.updateItem({ itemId: item.id, quantity });

  return {
    state: {
      pending,
      canDecrease: !pending && item.quantity > 1,
      canIncrease: !pending && item.quantity < CART_ITEM_MAX_QUANTITY,
    },
    functions: {
      decrease: () => setQuantity(item.quantity - 1),
      increase: () => setQuantity(item.quantity + 1),
      remove: () => remove.functions.removeItem(item.id),
    },
  };
}
