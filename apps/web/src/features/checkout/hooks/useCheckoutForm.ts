"use client";

import type { DeliveryAddressRequest } from "@khrumko-pizza/types";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { useCart } from "@/features/cart";
import { getHttpStatus } from "@/shared/api/getHttpStatus";
import { ROUTES } from "@/shared/config/routes.config";
import { formatOrderDate } from "@/shared/lib/formatOrderDate";

import { checkoutApi } from "../checkout.api";
import type { CheckoutValues, PaymentMethod } from "../checkout.types";

const HARDCODED_DELIVERY_ADDRESS: DeliveryAddressRequest = {
  street: "Marszałkowska",
  house: "10",
};

const HARDCODED_PHONE = "+48512345678";

export function useCheckoutForm() {
  const router = useRouter();
  const { cart, cartUpdatedAt } = useCart();
  const checkoutForm = useForm<CheckoutValues>({
    defaultValues: {
      phone: "",
      paymentMethod: "card",
    },
  });

  const { control } = checkoutForm;
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  const placeOrderMutation = useMutation({
    mutationFn: (values: CheckoutValues) =>
      checkoutApi.placeOrder({
        phone: values.phone.trim() || HARDCODED_PHONE,
        address: HARDCODED_DELIVERY_ADDRESS,
        saveCard: false,
      }),
    onSuccess: ({ orderId }) => {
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

  const submitError =
    placeOrderMutation.isError &&
    (getHttpStatus(placeOrderMutation.error) === 400
      ? "Проверьте номер телефона"
      : "Не удалось оформить заказ");

  return {
    form: checkoutForm,
    state: {
      cart,
      isEmpty: cart?.items.length === 0,
      orderDate: cart ? formatOrderDate(cartUpdatedAt) : undefined,
      paymentMethod,
      canSubmit: !placeOrderMutation.isPending && !placeOrderMutation.isSuccess,
      submitError: submitError || undefined,
    },
    functions: {
      onSubmit: checkoutForm.handleSubmit((values) =>
        placeOrderMutation.mutate(values),
      ),
      setPaymentMethod: (method: PaymentMethod) =>
        checkoutForm.setValue("paymentMethod", method),
    },
  };
}
