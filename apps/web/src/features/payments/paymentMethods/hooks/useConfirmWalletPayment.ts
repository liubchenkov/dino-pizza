"use client";

import { useElements, useStripe } from "@stripe/react-stripe-js";
import type { StripeExpressCheckoutElementConfirmEvent } from "@stripe/stripe-js";
import { useMutation } from "@tanstack/react-query";

import {
  CONFIRM_PAYMENT_MUTATION_KEY,
  PAYMENT_FAILED_MESSAGE,
} from "../../constants/payments.constants";
import { usePaymentConfirmed } from "../../hooks/usePaymentConfirmed";

interface UseConfirmWalletPaymentParams {
  orderId: string;
  clientSecret: string;
}

export function useConfirmWalletPayment({
  orderId,
  clientSecret,
}: UseConfirmWalletPaymentParams) {
  const stripe = useStripe();
  const elements = useElements();
  const onPaymentConfirmed = usePaymentConfirmed({ orderId, clientSecret });

  return useMutation({
    mutationKey: CONFIRM_PAYMENT_MUTATION_KEY,
    mutationFn: async (event: StripeExpressCheckoutElementConfirmEvent) => {
      if (!stripe || !elements) {
        event.paymentFailed({ reason: "fail" });
        throw new Error(PAYMENT_FAILED_MESSAGE);
      }

      const submitResult = await elements.submit();
      if (submitResult.error) {
        event.paymentFailed({ reason: "fail" });
        throw new Error(submitResult.error.message ?? PAYMENT_FAILED_MESSAGE);
      }

      const result = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: window.location.href },
        redirect: "if_required",
      });
      if (result.error) {
        event.paymentFailed({ reason: "fail" });
        throw new Error(result.error.message ?? PAYMENT_FAILED_MESSAGE);
      }

      return result.paymentIntent;
    },
    onSuccess: onPaymentConfirmed,
  });
}
