"use client";

import type { PaymentIntent } from "@stripe/stripe-js";
import { useQueryClient } from "@tanstack/react-query";

import { PAYMENT_QUERIES } from "../api/payments.queries";

interface UsePaymentConfirmedParams {
  orderId: string;
  clientSecret: string;
}

export function usePaymentConfirmed({
  orderId,
  clientSecret,
}: UsePaymentConfirmedParams) {
  const queryClient = useQueryClient();

  return (paymentIntent: PaymentIntent) => {
    queryClient.setQueryData(
      PAYMENT_QUERIES.paymentIntentStatus(orderId, clientSecret).queryKey,
      paymentIntent.status,
    );
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERIES.savedCards().queryKey,
    });
  };
}
