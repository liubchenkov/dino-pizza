"use client";

import { useQueryClient } from "@tanstack/react-query";

import { CART_QUERIES } from "../api/cart.queries";
import type { Cart } from "../cart.types";

export function useSetCart() {
  const queryClient = useQueryClient();

  return (cart: Cart) =>
    queryClient.setQueryData(CART_QUERIES.current().queryKey, cart);
}
