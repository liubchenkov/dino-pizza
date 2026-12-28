"use client";

import { useQuery } from "@tanstack/react-query";

import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

import { ORDERS_QUERIES } from "../api/orders.queries";
import { isActiveOrder } from "../helpers/isActiveOrder";

export function useOrderTile() {
  const ordersQuery = useQuery(ORDERS_QUERIES.list());
  const isHydrated = useIsHydrated();
  const orders = isHydrated ? ordersQuery.data : undefined;

  return {
    state: {
      error: isHydrated && ordersQuery.isError,
      hasNoOrders: orders?.length === 0,
      orderCount: orders?.length ?? 0,
      activeOrderCount: orders?.filter(isActiveOrder).length ?? 0,
    },
  };
}
