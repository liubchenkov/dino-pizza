import { queryOptions } from "@tanstack/react-query";

import { stripePromise } from "../helpers/stripePromise";
import { paymentsApi } from "./payments.api";

export const PAYMENT_QUERIES = {
  all: () => ["payments"] as const,

  order: (orderId: string) =>
    queryOptions({
      queryKey: [...PAYMENT_QUERIES.all(), "order", orderId] as const,
      queryFn: () => paymentsApi.getOrder(orderId),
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
