import { queryOptions } from "@tanstack/react-query";

import { ordersApi } from "./orders.api";

export const ORDERS_QUERIES = {
  all: () => ["orders"] as const,

  list: () =>
    queryOptions({
      queryKey: [...ORDERS_QUERIES.all(), "list"] as const,
      queryFn: () => ordersApi.getOrders(),
    }),
};
