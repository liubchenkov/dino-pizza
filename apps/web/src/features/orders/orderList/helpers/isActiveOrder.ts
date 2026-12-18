import type { OrderResponse } from "@khrumko-pizza/types";

export function isActiveOrder(order: OrderResponse): boolean {
  return order.status === "pending_payment";
}
