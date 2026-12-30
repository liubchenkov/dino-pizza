import type { EntityManager } from "@mikro-orm/postgresql";
import {
  BadRequestException,
  ConflictException,
  GoneException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type Stripe from "stripe";

import type { CartService } from "@/modules/cart/cart.service.js";
import type { PaymentsService } from "@/modules/payments/payments.service.js";

import type { OrderPaymentResponseDto } from "./dto/order-payment-response.dto.js";
import type { OrderResponseDto } from "./dto/order-response.dto.js";
import type { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import type { PlaceOrderDto } from "./dto/place-order.dto.js";
import type { Order } from "./entities/order.entity.js";
import { ORDER_DELIVERY_TRANSITIONS } from "./orders.constants.js";
import { OrderMapper } from "./orders.mapper.js";
import type { OrderRepository, OrderWithItems } from "./orders.repository.js";
import { OrdersService } from "./orders.service.js";

describe("OrdersService", () => {
  const create = vi.fn();
  const findDetailsForUser = vi.fn();
  const findByIdForUser = vi.fn();
  const findAllForUser = vi.fn();
  const findForCancellation = vi.fn();
  const cancelPayment = vi.fn();
  const refundPayment = vi.fn();
  const confirmPayment = vi.fn();
  const markPaymentFailed = vi.fn();
  const advanceDueDeliveries = vi.fn();
  const getItemsWithProducts = vi.fn();
  const removePurchasedItems = vi.fn();
  const createPaymentIntent = vi.fn();
  const getClientSecret = vi.fn();
  const constructWebhookEvent = vi.fn();
  const transactional = vi.fn();
  const service = new OrdersService(
    {
      create,
      findDetailsForUser,
      findByIdForUser,
      findAllForUser,
      findForCancellation,
      confirmPayment,
      markPaymentFailed,
      advanceDueDeliveries,
    } as unknown as OrderRepository,
    { getItemsWithProducts, removePurchasedItems } as unknown as CartService,
    {
      createPaymentIntent,
      cancelPayment,
      refundPayment,
      getClientSecret,
      constructWebhookEvent,
    } as unknown as PaymentsService,
    { transactional } as unknown as EntityManager,
  );
  const toResponse = vi.spyOn(OrderMapper, "toResponse");
  const toResponseArray = vi.spyOn(OrderMapper, "toResponseArray");
  const toPlaceOrderResponse = vi.spyOn(OrderMapper, "toPlaceOrderResponse");
  const toPaymentResponse = vi.spyOn(OrderMapper, "toPaymentResponse");
  const orderResponse = { id: "order-1" } as OrderResponseDto;
  const placeOrderResponse = { orderId: "order-1" } as PlaceOrderResponseDto;
  const paymentResponse = {
    amount: 1999,
    clientSecret: "pi_1_secret",
  } as OrderPaymentResponseDto;
  let order: Order;

  beforeEach(() => {
    vi.resetAllMocks();
    order = { id: "order-1", stripePaymentIntentId: null } as Order;
    toResponse.mockReturnValue(orderResponse);
    toPlaceOrderResponse.mockReturnValue(placeOrderResponse);
    toPaymentResponse.mockReturnValue(paymentResponse);
    create.mockReturnValue(order);
    createPaymentIntent.mockResolvedValue({
      paymentIntentId: "pi_1",
      clientSecret: "pi_1_secret",
    });
  });

  const makeCartItem = (
    name: string,
    size: string,
    crust: string | null,
    price: number,
    quantity: number,
  ) => {
    const variant = {
      getEntity: () => ({
        size,
        crust,
        price,
        product: { getEntity: () => ({ name }) },
      }),
    };

    return { id: "cart-" + name, quantity, variant };
  };

  const dto: PlaceOrderDto = {
    phone: "+48500100200",
    address: { city: "Warszawa", street: "Marszałkowska", house: "10" },
    saveCard: false,
  };

  describe("placeOrder", () => {
    beforeEach(() => {
      transactional.mockImplementation((work: () => Promise<void>) => work());
    });

    it("snapshots the cart into an order and removes the ordered items from the cart", async () => {
      const margherita = makeCartItem(
        "Margherita",
        "small",
        "crust_thin",
        1999,
        2,
      );
      const pepperoni = makeCartItem("Pepperoni", "large", null, 4199, 1);
      getItemsWithProducts.mockResolvedValue([margherita, pepperoni]);

      await expect(service.placeOrder("user-1", dto)).resolves.toBe(
        placeOrderResponse,
      );

      expect(getItemsWithProducts).toHaveBeenCalledWith("user-1");
      expect(create).toHaveBeenCalledWith({
        user: "user-1",
        phone: "+48500100200",
        address: {
          city: "Warszawa",
          street: "Marszałkowska",
          house: "10",
          entrance: null,
          doorCode: null,
          floor: null,
          apartment: null,
          courierComment: null,
        },
        totalPrice: 1999 * 2 + 4199,
        items: [
          {
            cartItemId: margherita.id,
            variant: margherita.variant,
            name: "Margherita",
            size: "small",
            crust: "crust_thin",
            unitPrice: 1999,
            quantity: 2,
          },
          {
            cartItemId: pepperoni.id,
            variant: pepperoni.variant,
            name: "Pepperoni",
            size: "large",
            crust: null,
            unitPrice: 4199,
            quantity: 1,
          },
        ],
      });
      expect(createPaymentIntent).toHaveBeenCalledWith(
        expect.objectContaining({ saveCard: false }),
      );
      expect(transactional).toHaveBeenCalledOnce();
      expect(removePurchasedItems).toHaveBeenCalledExactlyOnceWith("user-1", [
        expect.objectContaining({ cartItemId: margherita.id, quantity: 2 }),
        expect.objectContaining({ cartItemId: pepperoni.id, quantity: 1 }),
      ]);
      expect(toPlaceOrderResponse).toHaveBeenCalledWith(order);
    });

    it("keeps the optional address fields when they are given", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Margherita", "small", null, 1999, 1),
      ]);

      await service.placeOrder("user-1", {
        phone: "+48500100200",
        address: {
          city: "Warszawa",
          street: "Marszałkowska",
          house: "10",
          entrance: "2",
          doorCode: "1234",
          floor: "3",
          apartment: "5",
          courierComment: "Ring twice",
        },
        saveCard: false,
      });

      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({
          address: {
            city: "Warszawa",
            street: "Marszałkowska",
            house: "10",
            entrance: "2",
            doorCode: "1234",
            floor: "3",
            apartment: "5",
            courierComment: "Ring twice",
          },
        }),
      );
    });

    it("throws 400 for an empty cart and saves nothing", async () => {
      getItemsWithProducts.mockResolvedValue([]);

      await expect(service.placeOrder("user-1", dto)).rejects.toThrow(
        new BadRequestException("Cart is empty"),
      );

      expect(create).not.toHaveBeenCalled();
      expect(createPaymentIntent).not.toHaveBeenCalled();
      expect(transactional).not.toHaveBeenCalled();
    });

    it("throws 400 for a total below the minimum and saves nothing", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Sauce", "small", null, 199, 1),
      ]);

      await expect(service.placeOrder("user-1", dto)).rejects.toThrow(
        new BadRequestException("Order total must be at least 200 grosze"),
      );

      expect(createPaymentIntent).not.toHaveBeenCalled();
      expect(transactional).not.toHaveBeenCalled();
    });

    it("creates a payment intent for the order total and stores its id on the order", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Margherita", "small", null, 1999, 2),
      ]);
      let savedIntentId: string | null = null;
      transactional.mockImplementation(() => {
        savedIntentId = order.stripePaymentIntentId;
      });

      await service.placeOrder("user-1", {
        phone: dto.phone,
        address: dto.address,
        saveCard: true,
      });

      expect(createPaymentIntent).toHaveBeenCalledWith({
        userId: "user-1",
        orderId: "order-1",
        amount: 1999 * 2,
        saveCard: true,
      });
      expect(savedIntentId).toBe("pi_1");
    });

    it("saves nothing and keeps the cart when Stripe fails to create the payment intent", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Margherita", "small", null, 1999, 1),
      ]);
      createPaymentIntent.mockRejectedValue(new Error("Stripe is down"));

      await expect(service.placeOrder("user-1", dto)).rejects.toThrow(
        "Stripe is down",
      );

      expect(transactional).not.toHaveBeenCalled();
    });

    it("accepts a total exactly at the minimum", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Sauce", "small", null, 100, 2),
      ]);

      await service.placeOrder("user-1", dto);

      expect(transactional).toHaveBeenCalledOnce();
    });
  });

  describe("getOrders", () => {
    it("maps all orders of the user", async () => {
      const found = [{ id: "order-1" }] as OrderWithItems[];
      findAllForUser.mockResolvedValue(found);
      toResponseArray.mockReturnValue([orderResponse]);

      await expect(service.getOrders("user-1")).resolves.toStrictEqual([
        orderResponse,
      ]);

      expect(findAllForUser).toHaveBeenCalledWith("user-1");
      expect(toResponseArray).toHaveBeenCalledWith(found);
    });
  });

  describe("getOrder", () => {
    it("maps the user's own order", async () => {
      const found = { id: "order-1" } as OrderWithItems;
      findDetailsForUser.mockResolvedValue(found);

      await expect(service.getOrder("user-1", "order-1")).resolves.toBe(
        orderResponse,
      );

      expect(findDetailsForUser).toHaveBeenCalledWith("order-1", "user-1");
      expect(toResponse).toHaveBeenCalledWith(found);
    });

    it("throws 404 for an order that is not the user's", async () => {
      findDetailsForUser.mockResolvedValue(null);

      await expect(service.getOrder("user-1", "order-1")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("cancelOrder", () => {
    beforeEach(() => {
      transactional.mockImplementation((work: () => Promise<void>) => work());
      order.stripePaymentIntentId = "pi_1";
      findForCancellation.mockResolvedValue(order);
    });

    it("never cancels another customer's order", async () => {
      findForCancellation.mockResolvedValue(null);
      await expect(service.cancelOrder("user-2", order.id)).rejects.toThrow(
        NotFoundException,
      );
      expect(findForCancellation).toHaveBeenCalledWith(order.id, "user-2");
      expect(cancelPayment).not.toHaveBeenCalled();
      expect(refundPayment).not.toHaveBeenCalled();
    });

    it.each(["pending_payment", "payment_failed"] as const)(
      "cancels the %s intent before closing the order",
      async (status) => {
        order.status = status;
        await service.cancelOrder("user-1", order.id);
        expect(cancelPayment).toHaveBeenCalledWith("pi_1");
        expect(refundPayment).not.toHaveBeenCalled();
        expect(order.status).toBe("cancelled");
      },
    );

    it("requests only one refund even after a second cancellation", async () => {
      order.status = "preparing";
      await service.cancelOrder("user-1", order.id);
      await service.cancelOrder("user-1", order.id);
      expect(refundPayment).toHaveBeenCalledExactlyOnceWith("pi_1");
      expect(cancelPayment).not.toHaveBeenCalled();
      expect(order.status).toBe("cancelled");
    });

    it.each(["delivering", "delivered"] as const)(
      "rejects cancellation for a %s order",
      async (status) => {
        order.status = status;
        await expect(service.cancelOrder("user-1", order.id)).rejects.toThrow(
          ConflictException,
        );
        expect(cancelPayment).not.toHaveBeenCalled();
        expect(refundPayment).not.toHaveBeenCalled();
        expect(order.status).toBe(status);
      },
    );

    it("does not claim cancellation when a refund failed", async () => {
      order.status = "preparing";
      refundPayment.mockRejectedValue(new Error("Refund failed"));
      await expect(service.cancelOrder("user-1", order.id)).rejects.toThrow(
        "Refund failed",
      );
      expect(order.status).toBe("preparing");
    });
  });

  describe("advanceDeliveries", () => {
    const now = new Date("2026-12-30T12:00:00.000Z");
    const log = vi.spyOn(Logger.prototype, "log");

    it("completes deliveries before starting new ones", async () => {
      advanceDueDeliveries.mockResolvedValue(0);

      await service.advanceDeliveries(now);

      expect(advanceDueDeliveries.mock.calls).toStrictEqual([
        [ORDER_DELIVERY_TRANSITIONS.delivered, now],
        [ORDER_DELIVERY_TRANSITIONS.delivering, now],
      ]);
    });

    it("logs nothing when no order is due", async () => {
      advanceDueDeliveries.mockResolvedValue(0);

      await service.advanceDeliveries(now);

      expect(log).not.toHaveBeenCalled();
    });

    it.each([
      { deliveredCount: 2, deliveringCount: 0 },
      { deliveredCount: 0, deliveringCount: 3 },
    ])("logs the number of advanced orders: %o", async (counts) => {
      advanceDueDeliveries
        .mockResolvedValueOnce(counts.deliveredCount)
        .mockResolvedValueOnce(counts.deliveringCount);

      await service.advanceDeliveries(now);

      expect(log).toHaveBeenCalledExactlyOnceWith(
        counts,
        "Deliveries advanced",
      );
    });
  });

  describe("getOrderPayment", () => {
    const makeStoredOrder = (overrides: Partial<Order> = {}) =>
      ({
        id: "order-1",
        status: "pending_payment",
        totalPrice: 1999,
        stripePaymentIntentId: "pi_stored",
        ...overrides,
      }) as Order;

    it("returns the amount and a fresh client secret for the stored intent", async () => {
      const found = makeStoredOrder();
      findByIdForUser.mockResolvedValue(found);
      getClientSecret.mockResolvedValue("pi_stored_secret");

      await expect(service.getOrderPayment("user-1", "order-1")).resolves.toBe(
        paymentResponse,
      );

      expect(findByIdForUser).toHaveBeenCalledWith("order-1", "user-1");
      expect(getClientSecret).toHaveBeenCalledWith("pi_stored");
      expect(toPaymentResponse).toHaveBeenCalledWith(found, "pi_stored_secret");
    });

    it("lets the user retry after a failed payment", async () => {
      findByIdForUser.mockResolvedValue(
        makeStoredOrder({ status: "payment_failed" }),
      );
      getClientSecret.mockResolvedValue("pi_stored_secret");

      await expect(service.getOrderPayment("user-1", "order-1")).resolves.toBe(
        paymentResponse,
      );
    });

    it("throws 404 for an order that is not the user's", async () => {
      findByIdForUser.mockResolvedValue(null);

      await expect(
        service.getOrderPayment("user-1", "order-1"),
      ).rejects.toThrow(NotFoundException);

      expect(getClientSecret).not.toHaveBeenCalled();
    });

    it("does not issue a client secret after cancellation", async () => {
      findByIdForUser.mockResolvedValue(
        makeStoredOrder({ status: "cancelled" }),
      );
      await expect(
        service.getOrderPayment("user-1", "order-1"),
      ).rejects.toThrow(GoneException);
      expect(getClientSecret).not.toHaveBeenCalled();
    });

    it("throws 409 for an order that is already paid", async () => {
      findByIdForUser.mockResolvedValue(
        makeStoredOrder({ status: "preparing" }),
      );

      await expect(
        service.getOrderPayment("user-1", "order-1"),
      ).rejects.toThrow(ConflictException);

      expect(getClientSecret).not.toHaveBeenCalled();
    });

    it("throws 500 for an order without a payment intent", async () => {
      findByIdForUser.mockResolvedValue(
        makeStoredOrder({ stripePaymentIntentId: null }),
      );

      await expect(
        service.getOrderPayment("user-1", "order-1"),
      ).rejects.toThrow(InternalServerErrorException);

      expect(getClientSecret).not.toHaveBeenCalled();
    });
  });

  describe("handlePaymentWebhook", () => {
    const rawBody = Buffer.from("{}");
    const signature = "t=1,v1=abc";
    const makeEvent = (type: string, paymentIntentId = "pi_1") =>
      ({
        type,
        data: {
          object: { id: paymentIntentId, metadata: { orderId: "order-1" } },
        },
      }) as unknown as Stripe.Event;

    it("verifies the event with the raw body and the signature", async () => {
      constructWebhookEvent.mockReturnValue(makeEvent("customer.created"));

      await service.handlePaymentWebhook(rawBody, signature);

      expect(constructWebhookEvent).toHaveBeenCalledWith(rawBody, signature);
    });

    it("changes nothing when the event cannot be verified", async () => {
      constructWebhookEvent.mockImplementation(() => {
        throw new BadRequestException("Invalid webhook signature");
      });

      await expect(
        service.handlePaymentWebhook(rawBody, signature),
      ).rejects.toThrow(BadRequestException);

      expect(confirmPayment).not.toHaveBeenCalled();
      expect(markPaymentFailed).not.toHaveBeenCalled();
    });

    it("confirms the payment without touching the cart", async () => {
      constructWebhookEvent.mockReturnValue(
        makeEvent("payment_intent.succeeded"),
      );
      confirmPayment.mockResolvedValue(order);

      await service.handlePaymentWebhook(rawBody, signature);

      expect(confirmPayment).toHaveBeenCalledWith("pi_1");
      expect(removePurchasedItems).not.toHaveBeenCalled();
    });

    it("accepts a repeated success event", async () => {
      constructWebhookEvent.mockReturnValue(
        makeEvent("payment_intent.succeeded"),
      );
      confirmPayment.mockResolvedValue(null);

      await expect(
        service.handlePaymentWebhook(rawBody, signature),
      ).resolves.toBeUndefined();
    });

    it("records a failed payment for a failed payment and keeps the cart", async () => {
      constructWebhookEvent.mockReturnValue(
        makeEvent("payment_intent.payment_failed"),
      );

      await service.handlePaymentWebhook(rawBody, signature);

      expect(markPaymentFailed).toHaveBeenCalledWith("pi_1");
      expect(confirmPayment).not.toHaveBeenCalled();
      expect(removePurchasedItems).not.toHaveBeenCalled();
    });

    it("ignores other event types", async () => {
      constructWebhookEvent.mockReturnValue(makeEvent("customer.created"));

      await expect(
        service.handlePaymentWebhook(rawBody, signature),
      ).resolves.toBeUndefined();

      expect(confirmPayment).not.toHaveBeenCalled();
      expect(markPaymentFailed).not.toHaveBeenCalled();
      expect(removePurchasedItems).not.toHaveBeenCalled();
    });
  });
});
