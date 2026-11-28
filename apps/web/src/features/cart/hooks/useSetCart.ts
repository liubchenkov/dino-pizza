"use client";

import { useQueryClient } from "@tanstack/react-query";

import { CART_QUERIES } from "../cart.queries";
import type { Cart } from "../cart.types";

/** Every cart mutation returns the whole cart: put it into the cache, no refetch. */
export function useSetCart() {
  const queryClient = useQueryClient();

  return (cart: Cart) =>
    queryClient.setQueryData(CART_QUERIES.current().queryKey, cart);
}
