"use client";

import {
  CardNumberElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type {
  StripeCardCvcElementChangeEvent,
  StripeCardExpiryElementChangeEvent,
  StripeCardNumberElementChangeEvent,
} from "@stripe/stripe-js";
import { useMutation, useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { getHttpStatus } from "@/shared/api/getHttpStatus";

import { PAYMENT_QUERIES } from "../payments.queries";

export type CardFieldChangeEvent =
  | StripeCardNumberElementChangeEvent
  | StripeCardExpiryElementChangeEvent
  | StripeCardCvcElementChangeEvent;

type CardFieldType = CardFieldChangeEvent["elementType"];

const PAYMENT_FAILED_MESSAGE = "Не удалось провести оплату";

interface UsePaymentFormParams {
  orderId: string;
}

export function usePaymentForm({ orderId }: UsePaymentFormParams) {
  const stripe = useStripe();
  const elements = useElements();
  const orderPaymentQuery = useQuery(PAYMENT_QUERIES.orderPayment(orderId));
  const [completeFields, setCompleteFields] = useState<
    Record<CardFieldType, boolean>
  >({ cardNumber: false, cardExpiry: false, cardCvc: false });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<CardFieldType, string>>
  >({});

  const confirmPaymentMutation = useMutation({
    mutationFn: async (clientSecret: string) => {
      const card = elements?.getElement(CardNumberElement);
      if (!stripe || !card) {
        throw new Error(PAYMENT_FAILED_MESSAGE);
      }

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card },
      });
      if (result.error) {
        throw new Error(result.error.message ?? PAYMENT_FAILED_MESSAGE);
      }

      return result.paymentIntent;
    },
  });

  const loadErrorStatus = getHttpStatus(orderPaymentQuery.error);
  const isAlreadyPaid = loadErrorStatus === 409;
  const orderPayment = orderPaymentQuery.data;
  const isCardComplete = Object.values(completeFields).every(Boolean);
  const cardError =
    fieldErrors.cardNumber ??
    fieldErrors.cardExpiry ??
    fieldErrors.cardCvc ??
    confirmPaymentMutation.error?.message;

  const onCardFieldChange = (event: CardFieldChangeEvent) => {
    setCompleteFields((fields) => ({
      ...fields,
      [event.elementType]: event.complete,
    }));
    setFieldErrors((errors) => ({
      ...errors,
      [event.elementType]: event.error?.message,
    }));
  };

  const canSubmit =
    Boolean(orderPayment && stripe) &&
    isCardComplete &&
    !confirmPaymentMutation.isPending;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderPayment || !canSubmit) {
      return;
    }

    confirmPaymentMutation.mutate(orderPayment.clientSecret);
  };

  return {
    state: {
      orderPayment,
      isLoading: orderPaymentQuery.isPending,
      isNotFound: loadErrorStatus === 404,
      isLoadFailed: orderPaymentQuery.isError && !isAlreadyPaid,
      isPaid:
        isAlreadyPaid || confirmPaymentMutation.data?.status === "succeeded",
      isSubmitting: confirmPaymentMutation.isPending,
      canSubmit,
      cardError,
    },
    functions: {
      onSubmit,
      onCardFieldChange,
    },
  };
}
