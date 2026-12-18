import type { OrderResponse, OrderStatus } from "@khrumko-pizza/types";
import { describe, expect, it } from "vitest";

import { isActiveOrder } from "./isActiveOrder";

const makeOrder = (status: OrderStatus) => ({ status }) as OrderResponse;

describe("isActiveOrder", () => {
  it("treats an order waiting for payment as active", () => {
    expect(isActiveOrder(makeOrder("pending_payment"))).toBe(true);
  });

  it.each<OrderStatus>(["paid", "payment_failed"])(
    "puts a %s order into history",
    (status) => {
      expect(isActiveOrder(makeOrder(status))).toBe(false);
    },
  );
});
