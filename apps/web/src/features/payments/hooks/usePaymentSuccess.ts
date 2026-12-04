"use client";

import { useQuery } from "@tanstack/react-query";

import { getSizeLabel } from "@/features/cart";
import { formatOrderDate } from "@/shared/lib/formatOrderDate";
import { formatPrice } from "@/shared/lib/formatPrice";

import { formatDeliveryAddress } from "../lib/formatDeliveryAddress";
import { formatOrderNumber } from "../lib/formatOrderNumber";
import { PAYMENT_QUERIES } from "../payments.queries";

interface UsePaymentSuccessParams {
  orderId: string;
}

export function usePaymentSuccess({ orderId }: UsePaymentSuccessParams) {
  const orderQuery = useQuery(PAYMENT_QUERIES.order(orderId));
  const order = orderQuery.data;

  return {
    state: {
      orderNumber: formatOrderNumber(orderId),
      isLoading: orderQuery.isPending,
      isLoadFailed: orderQuery.isError,
      order: order && {
        items: order.items.map((item, index) => ({
          key: `${index}-${item.name}-${item.size}`,
          name: item.name,
          img: item.img,
          linePrice: formatPrice(item.unitPrice * item.quantity),
          details:
            item.quantity > 1
              ? `${getSizeLabel(item.size)} · ${item.quantity} шт.`
              : getSizeLabel(item.size),
        })),
        totalPrice: formatPrice(order.totalPrice),
        address: formatDeliveryAddress(order.address),
        orderDate: formatOrderDate(new Date(order.createdAt)),
      },
    },
  };
}
