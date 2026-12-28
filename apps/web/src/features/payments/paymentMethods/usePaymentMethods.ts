"use client";

import { useStripe } from "@stripe/react-stripe-js";
import type { StripeExpressCheckoutElementReadyEvent } from "@stripe/stripe-js";
import { useIsMutating, useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { PAYMENT_QUERIES } from "../api/payments.queries";
import { CONFIRM_PAYMENT_MUTATION_KEY } from "../constants/payments.constants";
import { useConfirmCardPayment } from "./hooks/useConfirmCardPayment";
import { useConfirmWalletPayment } from "./hooks/useConfirmWalletPayment";
import type { CardFieldChangeEvent } from "./paymentMethods.types";

type CardFieldType = CardFieldChangeEvent["elementType"];

export interface UsePaymentMethodsParams {
  orderId: string;
  clientSecret: string;
}

export function usePaymentMethods({
  orderId,
  clientSecret,
}: UsePaymentMethodsParams) {
  const stripe = useStripe();
  const [isWalletAvailable, setIsWalletAvailable] = useState(false);
  const [completeFields, setCompleteFields] = useState<
    Record<CardFieldType, boolean>
  >({ cardNumber: false, cardExpiry: false, cardCvc: false });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<CardFieldType, string>>
  >({});
  const savedCardsQuery = useQuery(PAYMENT_QUERIES.savedCards());
  const savedCards = savedCardsQuery.data ?? [];
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const savedCardId =
    selectedCard === null
      ? savedCards[0]?.id
      : savedCards.find((card) => card.id === selectedCard)?.id;
  const isNewCard = savedCardId === undefined;
  const [isSaveCardChecked, setIsSaveCardChecked] = useState(false);

  const confirmWalletPaymentMutation = useConfirmWalletPayment({
    orderId,
    clientSecret,
  });
  const confirmCardPaymentMutation = useConfirmCardPayment({
    orderId,
    clientSecret,
  });

  const isSubmitting =
    useIsMutating({ mutationKey: CONFIRM_PAYMENT_MUTATION_KEY }) > 0;
  const isCardComplete = Object.values(completeFields).every(Boolean);
  const cardFieldError =
    fieldErrors.cardNumber ?? fieldErrors.cardExpiry ?? fieldErrors.cardCvc;
  const isPaymentMethodReady = !isNewCard || isCardComplete;
  const canSubmit = stripe !== null && isPaymentMethodReady && !isSubmitting;

  const onWalletReady = (event: StripeExpressCheckoutElementReadyEvent) => {
    setIsWalletAvailable(Boolean(event.availablePaymentMethods));
  };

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

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    confirmCardPaymentMutation.mutate({
      cardSource: isNewCard ? "new" : "saved",
      savedCardId,
      isSaveCardChecked,
    });
  };

  return {
    state: {
      isWalletAvailable,
      walletError: confirmWalletPaymentMutation.error?.message,
      isSubmitting,
      isCardSubmitting: confirmCardPaymentMutation.isPending,
      canSubmit,
      cardFieldError,
      confirmError: confirmCardPaymentMutation.error?.message,
      isLoadingCards: savedCardsQuery.isPending,
      savedCards,
      cardValue: savedCardId ?? "new",
      isSaveCardChecked,
      isCardFieldsShown: !savedCardsQuery.isPending && isNewCard,
    },
    functions: {
      onWalletReady,
      onWalletConfirm: confirmWalletPaymentMutation.mutate,
      onSubmit,
      onCardFieldChange,
      onCardChange: setSelectedCard,
      onSaveCardChange: setIsSaveCardChecked,
    },
  };
}

export type UsePaymentMethodsResult = ReturnType<typeof usePaymentMethods>;
