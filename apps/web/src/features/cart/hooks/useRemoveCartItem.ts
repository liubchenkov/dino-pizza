"use client";

import { useMutation } from "@tanstack/react-query";

import { cartApi } from "../api/cart.api";
import { useSetCart } from "./useSetCart";

export function useRemoveCartItem() {
  const setCart = useSetCart();
  const removeMutation = useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: setCart,
  });

  return {
    state: { pending: removeMutation.isPending },
    functions: {
      removeItem: (itemId: string) => removeMutation.mutate(itemId),
    },
  };
}
