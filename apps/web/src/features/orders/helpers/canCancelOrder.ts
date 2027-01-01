import type { OrderResponse } from "@dino-pizza/types";

export function canCancelOrder(order: OrderResponse): boolean {
  return (
    order.status === "pending_payment" ||
    order.status === "payment_failed" ||
    order.status === "preparing"
  );
}
