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

import { useSetEmptyCart } from "@/features/cart";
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
  const setEmptyCart = useSetEmptyCart();
  const orderQuery = useQuery(PAYMENT_QUERIES.order(orderId));
  const isOrderPaid = orderQuery.data?.status === "paid";
  const isOrderAwaitingPayment = orderQuery.isSuccess && !isOrderPaid;
  const orderPaymentQuery = useQuery({
    ...PAYMENT_QUERIES.orderPayment(orderId),
    enabled: isOrderAwaitingPayment,
  });
  const clientSecret = orderPaymentQuery.data?.clientSecret ?? "";
  const paymentIntentStatusQuery = useQuery({
    ...PAYMENT_QUERIES.paymentIntentStatus(orderId, clientSecret),
    enabled: clientSecret !== "",
  });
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
    onSuccess: (paymentIntent) => {
      if (paymentIntent.status === "succeeded") {
        setEmptyCart();
      }
    },
  });

  const orderErrorStatus = getHttpStatus(orderQuery.error);
  const loadErrorStatus = getHttpStatus(orderPaymentQuery.error);
  const isAlreadyPaid =
    isOrderPaid ||
    loadErrorStatus === 409 ||
    paymentIntentStatusQuery.data === "succeeded";
  const isCheckingPaymentIntent =
    clientSecret !== "" && paymentIntentStatusQuery.isPending;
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
      isLoading:
        orderQuery.isPending ||
        (isOrderAwaitingPayment &&
          (orderPaymentQuery.isPending || isCheckingPaymentIntent)),
      isNotFound: orderErrorStatus === 404 || loadErrorStatus === 404,
      isLoadFailed:
        orderQuery.isError || (orderPaymentQuery.isError && !isAlreadyPaid),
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
