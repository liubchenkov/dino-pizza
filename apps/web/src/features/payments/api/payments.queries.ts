import { queryOptions } from "@tanstack/react-query";

import { paymentsApi } from "./payments.api";

export const PAYMENT_QUERIES = {
  all: () => ["payments"] as const,

  order: (orderId: string) =>
    queryOptions({
      queryKey: [...PAYMENT_QUERIES.all(), "order", orderId] as const,
      queryFn: () => paymentsApi.getOrder(orderId),
      gcTime: 0,
    }),

  orderPayment: (orderId: string) =>
    queryOptions({
      queryKey: [
        ...PAYMENT_QUERIES.all(),
        "order",
        orderId,
        "payment",
      ] as const,
      queryFn: () => paymentsApi.getOrderPayment(orderId),
      gcTime: 0,
    }),

  savedCards: () =>
    queryOptions({
      queryKey: [...PAYMENT_QUERIES.all(), "savedCards"] as const,
      queryFn: () => paymentsApi.listSavedCards(),
    }),

  paymentIntentStatus: (orderId: string, clientSecret: string) =>
    queryOptions({
      queryKey: [
        ...PAYMENT_QUERIES.all(),
        "order",
        orderId,
        "intentStatus",
      ] as const,
      queryFn: async () => {
        const { stripePromise } = await import("../helpers/stripePromise");
        const stripe = await stripePromise;
        if (!stripe) {
          throw new Error("Stripe.js failed to load");
        }

        const result = await stripe.retrievePaymentIntent(clientSecret);
        if (result.error) {
          throw new Error(result.error.message);
        }

        return result.paymentIntent.status;
      },
    }),
};
