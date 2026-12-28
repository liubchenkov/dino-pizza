import type { OrderResponse, OrderStatus } from "@dino-pizza/types";
import { describe, expect, it } from "vitest";

import { isActiveOrder } from "./isActiveOrder";

const makeOrder = (status: OrderStatus) => ({ status }) as OrderResponse;

describe("isActiveOrder", () => {
  it.each<OrderStatus>(["pending_payment", "preparing", "delivering"])(
    "keeps a %s order open",
    (status) => {
      expect(isActiveOrder(makeOrder(status))).toBe(true);
    },
  );

  it.each<OrderStatus>(["paid", "payment_failed", "delivered", "cancelled"])(
    "puts a %s order into history",
    (status) => {
      expect(isActiveOrder(makeOrder(status))).toBe(false);
    },
  );
});
