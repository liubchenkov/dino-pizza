import { OrderStatus } from "@dino-pizza/types";

import { ORDER_UNPAID_STATUSES } from "../orders.constants.js";

export function canCancelOrder(status: OrderStatus): boolean {
  return status === "preparing" || ORDER_UNPAID_STATUSES.includes(status);
}
