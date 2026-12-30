import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";
import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";
import { User } from "@/modules/users/user.entity.js";

import { DeliveryAddressResponseDto } from "./dto/delivery-address-response.dto.js";
import { OrderItemResponseDto } from "./dto/order-item-response.dto.js";
import { OrderPaymentResponseDto } from "./dto/order-payment-response.dto.js";
import { OrderResponseDto } from "./dto/order-response.dto.js";
import { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import { Order } from "./entities/order.entity.js";
import { OrderMapper } from "./orders.mapper.js";
import type { OrderWithItems } from "./orders.repository.js";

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

  function makeOrder(
    { withVariant }: { withVariant: boolean } = {
      withVariant: true,
    },
  ): OrderWithItems {
    const em = orm.em.fork();
    const user = em.create(User, { firstName: "Alice", email: "a@mail.com" });
    const product = em.create(Product, {
      category: "pizza",
      name: "Margherita",
      description: "",
      img: "https://cdn.example.com/margherita.png",
      sodium: "",
    });
    const variant = em.create(ProductVariant, {
      product,
      size: "small",
      crust: "crust_thin",
      price: 1999,
      volume: 0,
      img: "https://cdn.example.com/variant.png",
      weight: 310,
      calories: 250,
      carbohydrates: 30,
    });

    return em.create(Order, {
      user,
      phone: "+48500100200",
      address: {
        city: "Warszawa",
        street: "Marszałkowska",
        house: "10",
        entrance: "2",
        doorCode: null,
        floor: "3",
        apartment: null,
        courierComment: "Ring twice",
      },
      totalPrice: 5997,
      createdAt: new Date("2026-11-28T12:00:00.000Z"),
      items: [
        {
          variant: withVariant ? variant : null,
          name: "Margherita",
          size: "small",
          crust: "crust_thin",
          unitPrice: 1999,
          quantity: 3,
        },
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
            city: "Warszawa",
            street: "Marszałkowska",
            house: "10",
            entrance: "2",
            doorCode: null,
            floor: "3",
            apartment: null,
            courierComment: "Ring twice",
          }),
          items: [
            Object.assign(new OrderItemResponseDto(), {
              name: "Margherita",
              img: "https://cdn.example.com/margherita.png",
              size: "small",
              crust: "crust_thin",
              unitPrice: 1999,
              quantity: 3,
            }),
          ],
        }),
      );
    });

    it("returns a null image for an item whose variant was deleted", () => {
      const order = makeOrder({ withVariant: false });

      expect(OrderMapper.toResponse(order).items).toStrictEqual([
        Object.assign(new OrderItemResponseDto(), {
          name: "Margherita",
          img: null,
          size: "small",
          crust: "crust_thin",
          unitPrice: 1999,
          quantity: 3,
        }),
      ]);
    });
  });

  describe("toResponseArray", () => {
    it("maps every order with its items", () => {
      const first = makeOrder();
      const second = makeOrder({ withVariant: false });

      expect(OrderMapper.toResponseArray([first, second])).toStrictEqual([
        OrderMapper.toResponse(first),
        OrderMapper.toResponse(second),
      ]);
    });

    it("returns an empty array for no orders", () => {
      expect(OrderMapper.toResponseArray([])).toStrictEqual([]);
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
