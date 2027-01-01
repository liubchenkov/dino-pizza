"use client";

import { useQuery } from "@tanstack/react-query";

import { useCurrentUser } from "@/features/auth";

import { CART_QUERIES } from "../api/cart.queries";

export function useCart() {
  const user = useCurrentUser();
  const cartQuery = useQuery({
    ...CART_QUERIES.current(),
    enabled: Boolean(user),
  });

  return {
    cart: cartQuery.data,
    cartUpdatedAt: cartQuery.dataUpdatedAt,
    state: { isGuest: user === null, isLoading: cartQuery.isPending },
  };
}
