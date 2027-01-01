"use client";

import { useQuery } from "@tanstack/react-query";

import { formatDeliveryAddress } from "@/shared/lib/formatDeliveryAddress";
import { formatOrderDate } from "@/shared/lib/formatOrderDate";
import { formatOrderNumber } from "@/shared/lib/formatOrderNumber";
import { formatPrice } from "@/shared/lib/formatPrice";
import { getVariantLabel } from "@/shared/lib/getVariantLabel";

import { PAYMENT_QUERIES } from "../api/payments.queries";

interface UsePaymentSuccessParams {
  orderId: string;
}

export function usePaymentSuccess({ orderId }: UsePaymentSuccessParams) {
  const orderQuery = useQuery({
    ...PAYMENT_QUERIES.order(orderId),
    refetchInterval: ({ state }) => {
      const status = state.data?.status;
      const awaitingConfirmation =
        status === "pending_payment" || status === "payment_failed";
      return awaitingConfirmation && state.dataUpdateCount < 10 && !state.error
        ? 1500
        : false;
    },
  });
  const order = orderQuery.data;

  return {
    state: {
      orderNumber: formatOrderNumber(orderId),
      status: order?.status,
      isLoading: orderQuery.isPending,
      isLoadFailed: orderQuery.isError,
      order: order && {
        items: order.items.map((item, index) => ({
          key: `${index}-${item.name}-${item.size}-${item.crust}`,
          name: item.name,
          img: item.img,
          linePrice: formatPrice(item.unitPrice * item.quantity),
          details:
            item.quantity > 1
              ? `${getVariantLabel(item.size, item.crust)} · ${item.quantity} шт.`
              : getVariantLabel(item.size, item.crust),
        })),
        totalPrice: formatPrice(order.totalPrice),
        address: formatDeliveryAddress(order.address),
        orderDate: formatOrderDate(new Date(order.createdAt)),
      },
    },
  };
}
