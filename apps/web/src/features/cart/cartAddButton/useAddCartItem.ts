"use client";

import { useMutation } from "@tanstack/react-query";

import { useCurrentUser, useRedirectToLogin } from "@/features/auth";
import { getHttpStatus } from "@/shared/api/getHttpStatus";

import { cartApi } from "../api/cart.api";
import type { Cart } from "../cart.types";
import { useSetCart } from "../hooks/useSetCart";

interface UseAddCartItemParams {
  onAdded?: () => void;
}

export function useAddCartItem({ onAdded }: UseAddCartItemParams = {}) {
  const user = useCurrentUser();
  const redirectToLogin = useRedirectToLogin();
  const setCart = useSetCart();
  const addMutation = useMutation({
    mutationFn: (variantId: string) => cartApi.addItem(variantId),
    onSuccess: (cart: Cart) => {
      setCart(cart);
      onAdded?.();
    },

    onError: (error) => {
      if (getHttpStatus(error) === 401) {
        redirectToLogin();
      }
    },
  });

  return {
    state: { pending: addMutation.isPending },
    functions: {
      addItem: (variantId: string) =>
        user === null ? redirectToLogin() : addMutation.mutate(variantId),
    },
  };
}
