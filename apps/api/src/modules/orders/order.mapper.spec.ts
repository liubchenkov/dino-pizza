import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";
import { User } from "@/modules/users/user.entity.js";

import { DeliveryAddressResponseDto } from "./dto/delivery-address-response.dto.js";
import { OrderItemResponseDto } from "./dto/order-item-response.dto.js";
import { OrderPaymentResponseDto } from "./dto/order-payment-response.dto.js";
import { OrderResponseDto } from "./dto/order-response.dto.js";
import { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import { Order } from "./entities/order.entity.js";
import { OrderMapper } from "./order.mapper.js";
import type { OrderWithItems } from "./order.repository.js";

describe("OrderMapper", () => {
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await MikroORM.init(
      createOrmConfig("postgresql://unused@localhost/unused"),
    );
  });

  afterAll(async () => {
    await orm.close();
  });

  function makeOrder(): OrderWithItems {
    const em = orm.em.fork();
    const user = em.create(User, { firstname: "Alice", email: "a@mail.com" });

    return em.create(Order, {
      user,
      phone: "+48500100200",
      address: {
        street: "Marszałkowska",
        house: "10",
        apartment: null,
        courierComment: "Ring twice",
      },
      totalPrice: 5997,
      createdAt: new Date("2026-11-28T12:00:00.000Z"),
      items: [
        { name: "Margherita", size: "small", unitPrice: 1999, quantity: 3 },
      ],
    }) as OrderWithItems;
  }

  describe("toResponse", () => {
    it("returns the order with its address and item snapshots", () => {
      const order = makeOrder();

      expect(OrderMapper.toResponse(order)).toStrictEqual(
        Object.assign(new OrderResponseDto(), {
          id: order.id,
          status: "pending_payment",
          totalPrice: 5997,
          createdAt: "2026-11-28T12:00:00.000Z",
          address: Object.assign(new DeliveryAddressResponseDto(), {
            street: "Marszałkowska",
            house: "10",
            apartment: null,
            courierComment: "Ring twice",
          }),
          items: [
            Object.assign(new OrderItemResponseDto(), {
              name: "Margherita",
              size: "small",
              unitPrice: 1999,
              quantity: 3,
            }),
          ],
        }),
      );
    });
  });

  describe("toPaymentResponse", () => {
    it("returns the order total as the amount and the given client secret", () => {
      const order = makeOrder();

      expect(OrderMapper.toPaymentResponse(order, "pi_1_secret")).toStrictEqual(
        Object.assign(new OrderPaymentResponseDto(), {
          amount: 5997,
          clientSecret: "pi_1_secret",
        }),
      );
    });
  });

  describe("toPlaceOrderResponse", () => {
    it("returns only the order id", () => {
      const order = makeOrder();

      expect(OrderMapper.toPlaceOrderResponse(order)).toStrictEqual(
        Object.assign(new PlaceOrderResponseDto(), { orderId: order.id }),
      );
    });
  });
});
