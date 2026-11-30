"use client";

import type { DeliveryAddressRequest } from "@khrumko-pizza/types";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { useCart } from "@/features/cart";
import { getHttpStatus } from "@/shared/api/getHttpStatus";
import { ROUTES } from "@/shared/config/routes.config";

import { checkoutApi } from "../checkout.api";
import type { CheckoutValues, PaymentMethod } from "../checkout.types";
import { formatOrderDate } from "../lib/formatOrderDate";

const HARDCODED_DELIVERY_ADDRESS: DeliveryAddressRequest = {
  street: "Marszałkowska",
  house: "10",
};

export function useCheckoutForm() {
  const router = useRouter();
  const { cart, cartUpdatedAt } = useCart();
  const checkoutForm = useForm<CheckoutValues>({
    defaultValues: {
      phone: "",
      paymentMethod: "card",
      payWithoutBinding: false,
    },
  });

  const { control } = checkoutForm;
  const phone = useWatch({ control, name: "phone" });
  const paymentMethod = useWatch({ control, name: "paymentMethod" });
  const payWithoutBinding = useWatch({ control, name: "payWithoutBinding" });

  const placeOrderMutation = useMutation({
    mutationFn: (values: CheckoutValues) =>
      checkoutApi.placeOrder({
        phone: values.phone,
        address: HARDCODED_DELIVERY_ADDRESS,
        saveCard: !values.payWithoutBinding,
      }),
    onSuccess: ({ orderId }) => {
      router.push(`${ROUTES.checkout}/${orderId}`);
    },
  });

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
      payWithoutBinding,
      canSubmit:
        paymentMethod === "card" &&
        phone.trim() !== "" &&
        !placeOrderMutation.isPending &&
        !placeOrderMutation.isSuccess,
      submitError: submitError || undefined,
    },
    functions: {
      onSubmit: checkoutForm.handleSubmit((values) =>
        placeOrderMutation.mutate(values),
      ),
      setPaymentMethod: (method: PaymentMethod) =>
        checkoutForm.setValue("paymentMethod", method),
      setPayWithoutBinding: (value: boolean) =>
        checkoutForm.setValue("payWithoutBinding", value),
    },
  };
}
