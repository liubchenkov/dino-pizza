"use client";

import { useQueryClient } from "@tanstack/react-query";

import { CART_QUERIES } from "../api/cart.queries";

export function useMarkCartStale() {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: CART_QUERIES.current().queryKey,
      refetchType: "none",
    });
}
