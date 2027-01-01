import type { OrderResponse, OrderStatus } from "@dino-pizza/types";
import { describe, expect, it } from "vitest";

import { canCancelOrder } from "./canCancelOrder";

const makeOrder = (status: OrderStatus) => ({ status }) as OrderResponse;

describe("canCancelOrder", () => {
  it.each<OrderStatus>(["pending_payment", "payment_failed", "preparing"])(
    "allows cancelling a %s order",
    (status) => {
      expect(canCancelOrder(makeOrder(status))).toBe(true);
    },
  );

  it.each<OrderStatus>(["delivering", "delivered", "cancelled"])(
    "forbids cancelling a %s order",
    (status) => {
      expect(canCancelOrder(makeOrder(status))).toBe(false);
    },
  );
});
