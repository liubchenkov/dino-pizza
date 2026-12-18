"use client";

import { useQuery } from "@tanstack/react-query";

import { getHttpStatus } from "@/shared/api/getHttpStatus";

import { PAYMENT_QUERIES } from "../api/payments.queries";

interface UsePaymentFormParams {
  orderId: string;
}

export function usePaymentForm({ orderId }: UsePaymentFormParams) {
  const orderQuery = useQuery(PAYMENT_QUERIES.order(orderId));
  const isOrderPaid = orderQuery.data?.status === "paid";
  const isOrderAwaitingPayment = orderQuery.isSuccess && !isOrderPaid;
  const orderPaymentQuery = useQuery({
    ...PAYMENT_QUERIES.orderPayment(orderId),
    enabled: isOrderAwaitingPayment,
  });
  const clientSecret = orderPaymentQuery.data?.clientSecret ?? "";
  const paymentIntentStatusQuery = useQuery({
    ...PAYMENT_QUERIES.paymentIntentStatus(orderId, clientSecret),
    enabled: clientSecret !== "",
  });

  const orderErrorStatus = getHttpStatus(orderQuery.error);
  const loadErrorStatus = getHttpStatus(orderPaymentQuery.error);
  const isAlreadyPaid =
    isOrderPaid ||
    loadErrorStatus === 409 ||
    paymentIntentStatusQuery.data === "succeeded";
  const isCheckingPaymentIntent =
    clientSecret !== "" && paymentIntentStatusQuery.isPending;

  return {
    state: {
      orderPayment: orderPaymentQuery.data,
      isLoading:
        orderQuery.isPending ||
        (isOrderAwaitingPayment &&
          (orderPaymentQuery.isPending || isCheckingPaymentIntent)),
      isNotFound: orderErrorStatus === 404 || loadErrorStatus === 404,
      isLoadFailed:
        orderQuery.isError || (orderPaymentQuery.isError && !isAlreadyPaid),
      isPaid: isAlreadyPaid,
    },
  };
}
