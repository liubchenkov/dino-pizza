"use client";

import { useForm, useWatch } from "react-hook-form";

import { useCart } from "@/features/cart";

import type { CheckoutValues, PaymentMethod } from "../checkout.types";
import { formatOrderDate } from "../lib/formatOrderDate";

export function useCheckoutForm() {
  const { cart, cartUpdatedAt } = useCart();
  const checkoutForm = useForm<CheckoutValues>({
    defaultValues: {
      phone: "",
      paymentMethod: "card",
      payWithoutBinding: false,
    },
  });

  const { control } = checkoutForm;
  const paymentMethod = useWatch({ control, name: "paymentMethod" });
  const payWithoutBinding = useWatch({ control, name: "payWithoutBinding" });

  return {
    form: checkoutForm,
    state: {
      cart,
      isEmpty: cart?.items.length === 0,
      orderDate: cart ? formatOrderDate(cartUpdatedAt) : undefined,
      paymentMethod,
      payWithoutBinding,
      canSubmit: false,
    },
    functions: {
      onSubmit: checkoutForm.handleSubmit(() => undefined),
      setPaymentMethod: (method: PaymentMethod) =>
        checkoutForm.setValue("paymentMethod", method),
      setPayWithoutBinding: (value: boolean) =>
        checkoutForm.setValue("payWithoutBinding", value),
    },
  };
}
