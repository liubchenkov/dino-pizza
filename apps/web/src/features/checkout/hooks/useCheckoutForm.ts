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
      /** `undefined` while the cart is loading. */
      cart,
      isEmpty: cart?.items.length === 0,
      // The order is placed now: the moment the cart was loaded stands in for
      // "now" without calling Date during render.
      orderDate: cart ? formatOrderDate(cartUpdatedAt) : undefined,
      paymentMethod,
      payWithoutBinding,
      // There is no delivery address yet (no addresses API): ordering waits.
      canSubmit: false,
    },
    functions: {
      // Orders API is not there yet: the submit button stays disabled.
      onSubmit: checkoutForm.handleSubmit(() => undefined),
      setPaymentMethod: (method: PaymentMethod) =>
        checkoutForm.setValue("paymentMethod", method),
      setPayWithoutBinding: (value: boolean) =>
        checkoutForm.setValue("payWithoutBinding", value),
    },
  };
}
