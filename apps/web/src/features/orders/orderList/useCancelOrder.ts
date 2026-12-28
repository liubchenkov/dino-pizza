import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { getHttpStatus } from "@/shared/api/getHttpStatus";

import { ordersApi } from "../api/orders.api";
import { ORDERS_QUERIES } from "../api/orders.queries";

export function useCancelOrder(orderId: string) {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const list = ORDERS_QUERIES.list();
  const cancellation = useMutation({
    mutationFn: () => ordersApi.cancelOrder(orderId),
    onSuccess: async () => {
      await client.cancelQueries({ queryKey: list.queryKey });
      setOpen(false);
      client.setQueryData(list.queryKey, (orders) =>
        orders?.map((order) =>
          order.id === orderId
            ? { ...order, status: "cancelled" as const }
            : order,
        ),
      );
    },
    onSettled: () => client.invalidateQueries({ queryKey: list.queryKey }),
  });

  return {
    state: {
      open,
      pending: cancellation.isPending,
      error: cancellation.isError
        ? getHttpStatus(cancellation.error) === 409
          ? "Сейчас отмена недоступна. Проверьте статус заказа."
          : "Не удалось подтвердить отмену. Обновите страницу и проверьте статус заказа."
        : null,
    },
    functions: {
      cancel: () => cancellation.mutate(),
      changeOpen: (next: boolean) => {
        if (cancellation.isPending) return;
        cancellation.reset();
        setOpen(next);
      },
    },
  };
}
