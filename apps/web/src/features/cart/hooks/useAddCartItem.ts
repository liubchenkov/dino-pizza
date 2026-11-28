"use client";

import { useMutation } from "@tanstack/react-query";

import { useCurrentUser, useRedirectToLogin } from "@/features/auth";
import { getHttpStatus } from "@/shared/api/getHttpStatus";

import { cartApi } from "../cart.api";
import { useSetCart } from "./useSetCart";

export function useAddCartItem() {
  const user = useCurrentUser();
  const redirectToLogin = useRedirectToLogin();
  const setCart = useSetCart();
  const addMutation = useMutation({
    mutationFn: (productId: string) => cartApi.addItem(productId),
    onSuccess: setCart,

    onError: (error) => {
      if (getHttpStatus(error) === 401) {
        redirectToLogin();
      }
    },
  });

  return {
    state: { pending: addMutation.isPending },
    functions: {
      addItem: (productId: string) =>
        user === null ? redirectToLogin() : addMutation.mutate(productId),
    },
  };
}
