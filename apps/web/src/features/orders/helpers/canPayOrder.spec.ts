import type { OrderResponse, OrderStatus } from "@dino-pizza/types";
import { describe, expect, it } from "vitest";

import { canPayOrder } from "./canPayOrder";

const makeOrder = (status: OrderStatus) => ({ status }) as OrderResponse;

describe("canPayOrder", () => {
  it.each<OrderStatus>(["pending_payment", "payment_failed"])(
    "allows paying a %s order",
    (status) => {
      expect(canPayOrder(makeOrder(status))).toBe(true);
    },
  );

  it.each<OrderStatus>(["preparing", "delivering", "delivered", "cancelled"])(
    "forbids paying a %s order",
    (status) => {
      expect(canPayOrder(makeOrder(status))).toBe(false);
    },
  );
});
