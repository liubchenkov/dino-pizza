"use client";

import { useSetCart } from "./useSetCart";

export function useSetEmptyCart() {
  const setCart = useSetCart();

  return () => setCart({ items: [], totalQuantity: 0, totalPrice: 0 });
}
