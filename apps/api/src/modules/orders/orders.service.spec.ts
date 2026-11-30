import { BadRequestException, NotFoundException } from "@nestjs/common";

import type { CartService } from "@/modules/cart/cart.service.js";
import type { PaymentsService } from "@/modules/payments/payments.service.js";

import type { OrderResponseDto } from "./dto/order-response.dto.js";
import type { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import type { PlaceOrderDto } from "./dto/place-order.dto.js";
import type { Order } from "./entities/order.entity.js";
import { OrderMapper } from "./order.mapper.js";
import type { OrderRepository, OrderWithItems } from "./order.repository.js";
import { OrdersService } from "./orders.service.js";

describe("OrdersService", () => {
  const create = vi.fn();
  const persist = vi.fn();
  const flush = vi.fn();
  const findOneWithItemsByIdAndUser = vi.fn();
  const getItemsWithProducts = vi.fn();
  const createPaymentIntent = vi.fn();
  const service = new OrdersService(
    {
      create,
      persist,
      flush,
      findOneWithItemsByIdAndUser,
    } as unknown as OrderRepository,
    { getItemsWithProducts } as unknown as CartService,
    { createPaymentIntent } as unknown as PaymentsService,
  );
  const toResponse = vi.spyOn(OrderMapper, "toResponse");
  const toPlaceOrderResponse = vi.spyOn(OrderMapper, "toPlaceOrderResponse");
  const orderResponse = { id: "order-1" } as OrderResponseDto;
  const placeOrderResponse = { orderId: "order-1" } as PlaceOrderResponseDto;
  let order: Order;

  beforeEach(() => {
    vi.resetAllMocks();
    order = { id: "order-1", stripePaymentIntentId: null } as Order;
    toResponse.mockReturnValue(orderResponse);
    toPlaceOrderResponse.mockReturnValue(placeOrderResponse);
    create.mockReturnValue(order);
    persist.mockReturnValue({ flush });
    createPaymentIntent.mockResolvedValue({
      paymentIntentId: "pi_1",
      clientSecret: "pi_1_secret",
    });
  });

  const makeCartItem = (
    name: string,
    type: string,
    price: number,
    quantity: number,
  ) => {
    const productSize = {
      getEntity: () => ({
        type,
        price,
        product: { getEntity: () => ({ name }) },
      }),
    };

    return { quantity, productSize };
  };

  const dto: PlaceOrderDto = {
    phone: "+48500100200",
    address: { street: "Marszałkowska", house: "10" },
    saveCard: false,
  };

  describe("placeOrder", () => {
    it("snapshots the cart into an order and saves it once", async () => {
      const margherita = makeCartItem("Margherita", "small", 1999, 2);
      const pepperoni = makeCartItem("Pepperoni", "large", 4199, 1);
      getItemsWithProducts.mockResolvedValue([margherita, pepperoni]);

      await expect(service.placeOrder("user-1", dto)).resolves.toBe(
        placeOrderResponse,
      );

      expect(getItemsWithProducts).toHaveBeenCalledWith("user-1");
      expect(create).toHaveBeenCalledWith({
        user: "user-1",
        phone: "+48500100200",
        address: {
          street: "Marszałkowska",
          house: "10",
          apartment: null,
          courierComment: null,
        },
        totalPrice: 1999 * 2 + 4199,
        items: [
          {
            productSize: margherita.productSize,
            name: "Margherita",
            size: "small",
            unitPrice: 1999,
            quantity: 2,
          },
          {
            productSize: pepperoni.productSize,
            name: "Pepperoni",
            size: "large",
            unitPrice: 4199,
            quantity: 1,
          },
        ],
      });
      expect(createPaymentIntent).toHaveBeenCalledWith(
        expect.objectContaining({ saveCard: false }),
      );
      expect(persist).toHaveBeenCalledWith(order);
      expect(flush).toHaveBeenCalledOnce();
      expect(toPlaceOrderResponse).toHaveBeenCalledWith(order);
    });

    it("keeps the optional address fields when they are given", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Margherita", "small", 1999, 1),
      ]);

      await service.placeOrder("user-1", {
        phone: "+48500100200",
        address: {
          street: "Marszałkowska",
          house: "10",
          apartment: "5",
          courierComment: "Ring twice",
        },
        saveCard: false,
      });

      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({
          address: {
            street: "Marszałkowska",
            house: "10",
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
      expect(flush).not.toHaveBeenCalled();
    });

    it("throws 400 for a total below the minimum and saves nothing", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Sauce", "small", 199, 1),
      ]);

      await expect(service.placeOrder("user-1", dto)).rejects.toThrow(
        new BadRequestException("Order total must be at least 200 grosze"),
      );

      expect(createPaymentIntent).not.toHaveBeenCalled();
      expect(flush).not.toHaveBeenCalled();
    });

    it("creates a payment intent for the order total and stores its id on the order", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Margherita", "small", 1999, 2),
      ]);
      let flushedIntentId: string | null = null;
      flush.mockImplementation(() => {
        flushedIntentId = order.stripePaymentIntentId;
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
      expect(persist).toHaveBeenCalledWith(order);
      expect(flushedIntentId).toBe("pi_1");
    });

    it("saves nothing when Stripe fails to create the payment intent", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Margherita", "small", 1999, 1),
      ]);
      createPaymentIntent.mockRejectedValue(new Error("Stripe is down"));

      await expect(service.placeOrder("user-1", dto)).rejects.toThrow(
        "Stripe is down",
      );

      expect(persist).not.toHaveBeenCalled();
      expect(flush).not.toHaveBeenCalled();
    });

    it("accepts a total exactly at the minimum", async () => {
      getItemsWithProducts.mockResolvedValue([
        makeCartItem("Sauce", "small", 100, 2),
      ]);

      await service.placeOrder("user-1", dto);

      expect(flush).toHaveBeenCalledOnce();
    });
  });

  describe("getOrder", () => {
    it("maps the user's own order", async () => {
      const found = { id: "order-1" } as OrderWithItems;
      findOneWithItemsByIdAndUser.mockResolvedValue(found);

      await expect(service.getOrder("user-1", "order-1")).resolves.toBe(
        orderResponse,
      );

      expect(findOneWithItemsByIdAndUser).toHaveBeenCalledWith(
        "order-1",
        "user-1",
      );
      expect(toResponse).toHaveBeenCalledWith(found);
    });

    it("throws 404 for an order that is not the user's", async () => {
      findOneWithItemsByIdAndUser.mockResolvedValue(null);

      await expect(service.getOrder("user-1", "order-1")).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
