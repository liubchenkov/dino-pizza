import type { OrderStatus } from "@dino-pizza/types";

export const ORDER_STATUSES = [
  "pending_payment",
  "payment_failed",
  "preparing",
  "delivering",
  "delivered",
  "cancelled",
] as const satisfies OrderStatus[];

export const ORDER_UNPAID_STATUSES: OrderStatus[] = [
  "pending_payment",
  "payment_failed",
] as const;

export const ORDER_MIN_TOTAL_PRICE = 200;

export const ORDER_DELIVERY_TRANSITIONS = {
  delivering: { from: "preparing", to: "delivering", minutesAfterPayment: 5 },
  delivered: { from: "delivering", to: "delivered", minutesAfterPayment: 10 },
} as const satisfies Record<
  string,
  { from: OrderStatus; to: OrderStatus; minutesAfterPayment?: number }
>;
