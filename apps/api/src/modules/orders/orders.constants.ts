import type { OrderStatus } from "@khrumko-pizza/types";

export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "payment_failed",
] as const satisfies readonly OrderStatus[];

export const ORDER_MIN_TOTAL_PRICE = 200;
