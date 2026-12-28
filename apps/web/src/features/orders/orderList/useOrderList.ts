"use client";

import { useQuery } from "@tanstack/react-query";

import { ORDERS_QUERIES } from "../api/orders.queries";
import { isActiveOrder } from "../helpers/isActiveOrder";

export function useOrderList() {
  const query = useQuery({
    ...ORDERS_QUERIES.list(),
    refetchOnMount: "always",
    refetchInterval: (query) =>
      query.state.data?.some(isActiveOrder) ? 30_000 : false,
  });
  const orders = query.data ?? [];

  return {
    state: {
      loading: query.isPending,
      error: query.isError && !query.data,
      active: orders.filter(isActiveOrder),
      history: orders.filter((order) => !isActiveOrder(order)),
    },
    functions: { retry: () => void query.refetch() },
  };
}
