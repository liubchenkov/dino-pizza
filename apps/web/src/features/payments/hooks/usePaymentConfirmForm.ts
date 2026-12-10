"use client";

import {
  CardNumberElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type {
  PaymentIntent,
  StripeCardCvcElementChangeEvent,
  StripeCardExpiryElementChangeEvent,
  StripeCardNumberElementChangeEvent,
  StripeExpressCheckoutElementConfirmEvent,
  StripeExpressCheckoutElementReadyEvent,
} from "@stripe/stripe-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { useSetEmptyCart } from "@/features/cart";

import { PAYMENT_QUERIES } from "../payments.queries";
import type { CardSource } from "../payments.types";

export type CardFieldChangeEvent =
  | StripeCardNumberElementChangeEvent
  | StripeCardExpiryElementChangeEvent
  | StripeCardCvcElementChangeEvent;

type CardFieldType = CardFieldChangeEvent["elementType"];

const PAYMENT_FAILED_MESSAGE = "Не удалось провести оплату";

interface UsePaymentConfirmFormParams {
  orderId: string;
  clientSecret: string;
}

export function usePaymentConfirmForm({
  orderId,
  clientSecret,
}: UsePaymentConfirmFormParams) {
  const stripe = useStripe();
  const elements = useElements();
  const queryClient = useQueryClient();
  const setEmptyCart = useSetEmptyCart();
  const [completeFields, setCompleteFields] = useState<
    Record<CardFieldType, boolean>
  >({ cardNumber: false, cardExpiry: false, cardCvc: false });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<CardFieldType, string>>
  >({});
  const [isWalletAvailable, setIsWalletAvailable] = useState(false);
  const savedCardsQuery = useQuery(PAYMENT_QUERIES.savedCards());
  const savedCards = savedCardsQuery.data ?? [];
  const hasSavedCards = savedCards.length > 0;
  const [selectedCardSource, setSelectedCardSource] =
    useState<CardSource | null>(null);
  const [selectedSavedCardId, setSelectedSavedCardId] = useState<string | null>(
    null,
  );
  const cardSource: CardSource =
    selectedCardSource ?? (hasSavedCards ? "saved" : "new");
  const savedCardId = selectedSavedCardId ?? savedCards[0]?.id;
  const [isSaveCardChecked, setIsSaveCardChecked] = useState(false);

  const onPaymentConfirmed = (paymentIntent: PaymentIntent) => {
    if (paymentIntent.status === "succeeded") {
      setEmptyCart();
    }
    queryClient.setQueryData(
      PAYMENT_QUERIES.paymentIntentStatus(orderId, clientSecret).queryKey,
      paymentIntent.status,
    );
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_QUERIES.savedCards().queryKey,
    });
  };

  const confirmCardPaymentMutation = useMutation({
    mutationFn: async () => {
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

  const confirmWalletPaymentMutation = useMutation({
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

  const isSubmitting =
    confirmCardPaymentMutation.isPending ||
    confirmWalletPaymentMutation.isPending;
  const isCardComplete = Object.values(completeFields).every(Boolean);
  const cardFieldError =
    fieldErrors.cardNumber ?? fieldErrors.cardExpiry ?? fieldErrors.cardCvc;
  const isPaymentMethodReady =
    cardSource === "saved" ? savedCardId !== undefined : isCardComplete;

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

  const onWalletReady = (event: StripeExpressCheckoutElementReadyEvent) => {
    setIsWalletAvailable(event.availablePaymentMethods !== undefined);
  };

  const canSubmit = stripe !== null && isPaymentMethodReady && !isSubmitting;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    confirmCardPaymentMutation.mutate();
  };

  return {
    state: {
      isSubmitting,
      isCardSubmitting: confirmCardPaymentMutation.isPending,
      canSubmit,
      cardFieldError,
      confirmError: confirmCardPaymentMutation.error?.message,
      isCardSourceLocked: isSubmitting || savedCardsQuery.isPending,
      hasSavedCards,
      savedCards,
      cardSource,
      savedCardId,
      isSavedCardsShown:
        !savedCardsQuery.isPending &&
        cardSource === "saved" &&
        savedCardId !== undefined,
      isSaveCardChecked,
      isCardFieldsShown: !savedCardsQuery.isPending && cardSource === "new",
      isWalletAvailable,
      walletError: confirmWalletPaymentMutation.error?.message,
    },
    functions: {
      onSubmit,
      onCardFieldChange,
      onCardSourceChange: setSelectedCardSource,
      onSavedCardChange: setSelectedSavedCardId,
      onSaveCardChange: setIsSaveCardChecked,
      onWalletReady,
      onWalletConfirm: confirmWalletPaymentMutation.mutate,
    },
  };
}
