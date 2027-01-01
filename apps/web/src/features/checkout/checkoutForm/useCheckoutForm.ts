"use client";

import type { SavedAddressResponse } from "@dino-pizza/types";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type FormEvent, useLayoutEffect } from "react";

import { useCurrentUser } from "@/features/auth";
import { useCart, useMarkCartStale } from "@/features/cart";
import { ROUTES } from "@/shared/config/routes.config";
import { formatOrderDate } from "@/shared/lib/formatOrderDate";

import { checkoutApi } from "./checkout.api";
import { toDeliveryAddressRequest } from "./helpers/toDeliveryAddressRequest";

const HARDCODED_PHONE = "+48512345678";

export function useCheckoutForm() {
  const router = useRouter();
  const { cart, cartUpdatedAt } = useCart();
  const markCartStale = useMarkCartStale();
  const savedAddress = useCurrentUser()?.address ?? null;

  const placeOrderMutation = useMutation({
    mutationFn: (address: SavedAddressResponse) =>
      checkoutApi.placeOrder({
        phone: HARDCODED_PHONE,
        address: toDeliveryAddressRequest(address),
        saveCard: false,
      }),
    onSuccess: ({ orderId }) => {
      void markCartStale();
      router.push(`${ROUTES.checkout}/${orderId}`);
    },
  });

  const { reset: resetMutation } = placeOrderMutation;
  useLayoutEffect(
    () => () => {
      resetMutation();
    },
    [resetMutation],
  );

  return {
    state: {
      cart,
      isLoading: cart === undefined,
      isEmpty: cart?.items.length === 0,
      orderDate: cart ? formatOrderDate(cartUpdatedAt) : undefined,
      canSubmit:
        savedAddress !== null &&
        !placeOrderMutation.isPending &&
        !placeOrderMutation.isSuccess,
      submitHint: savedAddress ? undefined : "Укажите адрес доставки",
      submitError: placeOrderMutation.isError
        ? "Не удалось оформить заказ"
        : undefined,
    },
    functions: {
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!savedAddress) {
          return;
        }

        placeOrderMutation.mutate(savedAddress);
      },
    },
  };
}
