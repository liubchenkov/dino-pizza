import { queryOptions } from "@tanstack/react-query";

import { paymentsApi } from "./payments.api";

export const PAYMENT_QUERIES = {
  all: () => ["payments"] as const,

  orderPayment: (orderId: string) =>
    queryOptions({
      queryKey: [...PAYMENT_QUERIES.all(), "order", orderId] as const,
      queryFn: () => paymentsApi.getOrderPayment(orderId),
    }),
};
