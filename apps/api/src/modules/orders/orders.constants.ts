import type { OrderStatus } from "@dino-pizza/types";

export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "payment_failed",
  "preparing",
  "delivering",
  "delivered",
  "cancelled",
] as const satisfies readonly OrderStatus[];

export const ORDER_MIN_TOTAL_PRICE = 200;
