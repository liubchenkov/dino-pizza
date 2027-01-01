"use client";

import { useQuery } from "@tanstack/react-query";

import { useCurrentUser } from "@/features/auth";
import { isActiveOrder, ORDERS_QUERIES } from "@/features/orders";
import { PAYMENT_QUERIES } from "@/features/payments";
import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

export function useUserProfile() {
  const currentUser = useCurrentUser();
  const ordersQuery = useQuery(ORDERS_QUERIES.list());
  const savedCardsQuery = useQuery(PAYMENT_QUERIES.savedCards());
  const isHydrated = useIsHydrated();

  const user = isHydrated ? currentUser : undefined;
  const orders = isHydrated ? ordersQuery.data : undefined;
  const savedCards = isHydrated ? savedCardsQuery.data : undefined;

  return {
    state: {
      user,
      isUserLoading: !user,
      orders: {
        isLoading: !isHydrated || ordersQuery.isPending,
        error: isHydrated && ordersQuery.isError,
        hasNoOrders: orders?.length === 0,
        orderCount: orders?.length ?? 0,
        activeOrderCount: orders?.filter(isActiveOrder).length ?? 0,
      },
      savedCards: {
        isLoading: !isHydrated || savedCardsQuery.isPending,
        error: isHydrated && savedCardsQuery.isError,
        hasNoCards: savedCards?.length === 0,
      },
    },
  };
}

export type UserProfileState = ReturnType<typeof useUserProfile>["state"];
