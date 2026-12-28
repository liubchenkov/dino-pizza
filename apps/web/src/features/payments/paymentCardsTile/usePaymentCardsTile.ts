"use client";

import { useQuery } from "@tanstack/react-query";

import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

import { PAYMENT_QUERIES } from "../api/payments.queries";

export function usePaymentCardsTile() {
  const savedCardsQuery = useQuery(PAYMENT_QUERIES.savedCards());
  const isHydrated = useIsHydrated();
  const savedCards = isHydrated ? savedCardsQuery.data : undefined;

  return {
    state: {
      error: isHydrated && savedCardsQuery.isError,
      hasNoCards: savedCards?.length === 0,
      firstCard: savedCards?.[0],
      cardCount: savedCards?.length ?? 0,
    },
  };
}
