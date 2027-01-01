import type { OrderResponse } from "@dino-pizza/types";

export function canPayOrder(order: OrderResponse): boolean {
  return (
    order.status === "pending_payment" || order.status === "payment_failed"
  );
}
