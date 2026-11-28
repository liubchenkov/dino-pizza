"use client";

import { useQuery } from "@tanstack/react-query";

import { useCurrentUser } from "@/features/auth";

import { CART_QUERIES } from "../cart.queries";

export function useCart() {
  const user = useCurrentUser();
  // A guest has no cart: the request would only be a guaranteed 401.
  const cartQuery = useQuery({
    ...CART_QUERIES.current(),
    enabled: Boolean(user),
  });

  return {
    cart: cartQuery.data,
    /** When the cart was last loaded, ms since epoch; 0 before that. */
    cartUpdatedAt: cartQuery.dataUpdatedAt,
    state: { isGuest: user === null },
  };
}
