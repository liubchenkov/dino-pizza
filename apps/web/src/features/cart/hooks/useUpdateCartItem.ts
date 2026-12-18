"use client";

import { useMutation } from "@tanstack/react-query";

import { cartApi } from "../api/cart.api";
import { useSetCart } from "./useSetCart";

type UpdateCartItemVariables = { itemId: string; quantity: number };

export function useUpdateCartItem() {
  const setCart = useSetCart();
  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: UpdateCartItemVariables) =>
      cartApi.updateItem(itemId, quantity),
    onSuccess: setCart,
  });

  return {
    state: { pending: updateMutation.isPending },
    functions: {
      updateItem: (variables: UpdateCartItemVariables) =>
        updateMutation.mutate(variables),
    },
  };
}
