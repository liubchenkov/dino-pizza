import type { OrderResponse } from "@dino-pizza/types";

export function isActiveOrder(order: OrderResponse): boolean {
  return (
    order.status === "pending_payment" ||
    order.status === "preparing" ||
    order.status === "delivering"
  );
}
