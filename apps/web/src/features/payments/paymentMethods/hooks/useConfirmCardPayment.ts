"use client";

import {
  CardNumberElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { useMutation } from "@tanstack/react-query";

import {
  CONFIRM_PAYMENT_MUTATION_KEY,
  PAYMENT_FAILED_MESSAGE,
} from "../../constants/payments.constants";
import { usePaymentConfirmed } from "../../hooks/usePaymentConfirmed";
import type { ConfirmCardPaymentVariables } from "../paymentMethods.types";

interface UseConfirmCardPaymentParams {
  orderId: string;
  clientSecret: string;
}

export function useConfirmCardPayment({
  orderId,
  clientSecret,
}: UseConfirmCardPaymentParams) {
  const stripe = useStripe();
  const elements = useElements();
  const onPaymentConfirmed = usePaymentConfirmed({ orderId, clientSecret });

  return useMutation({
    mutationKey: CONFIRM_PAYMENT_MUTATION_KEY,
    mutationFn: async ({
      cardSource,
      savedCardId,
      isSaveCardChecked,
    }: ConfirmCardPaymentVariables) => {
      const card = elements?.getElement(CardNumberElement);
      const paymentMethod =
        cardSource === "saved" ? savedCardId : card ? { card } : undefined;
      if (!stripe || !paymentMethod) {
        throw new Error(PAYMENT_FAILED_MESSAGE);
      }

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethod,
        setup_future_usage:
          cardSource === "new" && isSaveCardChecked ? "on_session" : undefined,
      });
      if (result.error) {
        throw new Error(result.error.message ?? PAYMENT_FAILED_MESSAGE);
      }

      return result.paymentIntent;
    },
    onSuccess: onPaymentConfirmed,
  });
}
