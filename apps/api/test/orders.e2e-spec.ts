import type { OrderStatus } from "@dino-pizza/types";
import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import Stripe from "stripe";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";
import { Order } from "@/modules/orders/entities/order.entity.js";
import { OrdersService } from "@/modules/orders/orders.service.js";
import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

const sessionCookieOf = (res: request.Response): string => {
  const header = res.headers["set-cookie"] as unknown as string[];
  return header.find((cookie) => cookie.startsWith("sid="))!.split(";")[0];
};

describe("Orders (e2e)", () => {
  let app: INestApplication<App>;
  let orm: MikroORM;
  let paymentIntentCount = 0;

  const stripe = {
    webhooks: { constructEvent: vi.fn() },
    customers: {
      create: vi.fn(async () => ({ id: "cus_test" })),
    },
    paymentIntents: {
      create: vi.fn(async () => {
        paymentIntentCount += 1;
        const id = `pi_test_${paymentIntentCount}`;
        return { id, client_secret: `${id}_secret` };
      }),
      retrieve: vi.fn(async (id: string) => ({
        id,
        client_secret: `${id}_secret`,
      })),
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(Stripe)
      .useValue(stripe)
      .compile();

    app = moduleRef.createNestApplication({ rawBody: true });
    configureApp(app);
    await app.init();

    orm = app.get(MikroORM);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await orm.schema.clear();
    vi.clearAllMocks();
  });

  const http = () => request(app.getHttpServer());

  const loggedIn = async (email = "alice@mail.com"): Promise<string> => {
    const credentials = { email, password: "password123" };
    await http()
      .post("/api/auth/register")
      .send({ ...credentials, firstName: "Alice" })
      .expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);

    return sessionCookieOf(res);
  };

  const seedProduct = async (
    name: string,
    price: number,
  ): Promise<{ variantId: string }> => {
    const em = orm.em.fork();
    const product = em.create(Product, {
      category: "pizza",
      name,
      description: `${name} description`,
      img: `https://cdn.example.com/${name}.png`,
      sodium: "",
    });
    const variant = em.create(ProductVariant, {
      product,
      size: "small",
      crust: "crust_thin",
      price,
      volume: 0,
      img: "https://cdn.example.com/variant.png",
      weight: 310,
      calories: 250,
      carbohydrates: 30,
    });
    await em.flush();

    return { variantId: variant.id };
  };

  const addToCart = (cookie: string, variantId: string) =>
    http()
      .post("/api/cart/items")
      .set("Cookie", cookie)
      .send({ variantId })
      .expect(201);

  const placeOrder = (cookie: string, body: object = validBody) =>
    http().post("/api/orders").set("Cookie", cookie).send(body);

  const validBody = {
    phone: "+48500100200",
    address: { city: "Warszawa", street: "Marszałkowska", house: "10" },
    saveCard: false,
  };

  const unknownId = "0190a000-0000-7000-8000-000000000000";

  describe("auth", () => {
    it("rejects a guest on every order route", async () => {
      await http().post("/api/orders").send(validBody).expect(401);
      await http().get("/api/orders").expect(401);
      await http().get(`/api/orders/${unknownId}`).expect(401);
      await http().get(`/api/orders/${unknownId}/payment`).expect(401);
    });
  });

  describe("POST /api/orders", () => {
    it("places an order from the cart and returns it by id", async () => {
      const cookie = await loggedIn();
      const { variantId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, variantId);
      await addToCart(cookie, variantId);

      const placed = await placeOrder(cookie, {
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
      }).expect(201);

      expect(placed.body).toStrictEqual({ orderId: expect.any(String) });

      const res = await http()
        .get(`/api/orders/${placed.body.orderId}`)
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body).toStrictEqual({
        id: placed.body.orderId,
        status: "pending_payment",
        totalPrice: 3998,
        createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T.+Z$/),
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
        items: [
          {
            name: "Margherita",
            img: "https://cdn.example.com/Margherita.png",
            size: "small",
            crust: "crust_thin",
            unitPrice: 1999,
            quantity: 2,
          },
        ],
      });
    });

    it("keeps the item but drops its image when the variant is deleted", async () => {
      const cookie = await loggedIn();
      const { variantId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, variantId);
      const placed = await placeOrder(cookie).expect(201);

      await orm.em.fork().nativeDelete(ProductVariant, { id: variantId });

      const res = await http()
        .get(`/api/orders/${placed.body.orderId}`)
        .set("Cookie", cookie)
        .expect(200);
      expect(res.body.items).toStrictEqual([
        {
          name: "Margherita",
          img: null,
          size: "small",
          crust: "crust_thin",
          unitPrice: 1999,
          quantity: 1,
        },
      ]);
    });

    it("keeps the snapshot when the product price changes later", async () => {
      const cookie = await loggedIn();
      const { variantId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, variantId);
      const placed = await placeOrder(cookie).expect(201);

      await orm.em
        .fork()
        .nativeUpdate(ProductVariant, { id: variantId }, { price: 9999 });

      const res = await http()
        .get(`/api/orders/${placed.body.orderId}`)
        .set("Cookie", cookie)
        .expect(200);
      expect(res.body).toMatchObject({
        totalPrice: 1999,
        items: [{ unitPrice: 1999 }],
      });
    });

    it("stores null for the optional address fields", async () => {
      const cookie = await loggedIn();
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).variantId,
      );
      const placed = await placeOrder(cookie).expect(201);

      const res = await http()
        .get(`/api/orders/${placed.body.orderId}`)
        .set("Cookie", cookie)
        .expect(200);
      expect(res.body.address).toStrictEqual({
        city: "Warszawa",
        street: "Marszałkowska",
        house: "10",
        entrance: null,
        doorCode: null,
        floor: null,
        apartment: null,
        courierComment: null,
      });
    });

    it("empties the cart", async () => {
      const cookie = await loggedIn();
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).variantId,
      );

      await placeOrder(cookie).expect(201);

      const cart = await http().get("/api/cart").set("Cookie", cookie);
      expect(cart.body.items).toStrictEqual([]);
    });

    it("keeps the cart when Stripe fails to create the payment intent", async () => {
      const cookie = await loggedIn();
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).variantId,
      );
      stripe.paymentIntents.create.mockRejectedValueOnce(
        new Error("Stripe is down"),
      );

      await placeOrder(cookie).expect(500);

      const cart = await http().get("/api/cart").set("Cookie", cookie);
      expect(cart.body.items).toHaveLength(1);
      const orders = await http().get("/api/orders").set("Cookie", cookie);
      expect(orders.body).toStrictEqual([]);
    });

    it("keeps items added while the payment intent is being created", async () => {
      const cookie = await loggedIn();
      const ordered = await seedProduct("Margherita", 1999);
      const extra = await seedProduct("Cheese", 2099);
      await addToCart(cookie, ordered.variantId);
      stripe.paymentIntents.create.mockImplementationOnce(async () => {
        await addToCart(cookie, ordered.variantId);
        await addToCart(cookie, extra.variantId);
        return { id: "pi_slow", client_secret: "pi_slow_secret" };
      });

      await placeOrder(cookie).expect(201);

      const cart = await http().get("/api/cart").set("Cookie", cookie);
      expect(cart.body.items).toEqual([
        expect.objectContaining({ name: "Margherita", quantity: 1 }),
        expect.objectContaining({ name: "Cheese", quantity: 1 }),
      ]);
    });

    it("returns 400 for an empty cart", async () => {
      const cookie = await loggedIn();

      await placeOrder(cookie).expect(400);
    });

    it("returns 400 for a total below 2.00 zł", async () => {
      const cookie = await loggedIn();
      await addToCart(cookie, (await seedProduct("Sauce", 199)).variantId);

      await placeOrder(cookie).expect(400);
    });

    it("returns 400 for an invalid body", async () => {
      const cookie = await loggedIn();
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).variantId,
      );
      const invalidBodies = [
        {},
        { ...validBody, phone: "123" },
        { phone: validBody.phone },
        { phone: validBody.phone, address: validBody.address },
        { ...validBody, saveCard: "yes" },
        { ...validBody, address: "Marszałkowska 10" },
        { ...validBody, address: { street: "Marszałkowska" } },
        { ...validBody, address: { street: "  ", house: "10" } },
        {
          ...validBody,
          address: { street: "Marszałkowska", house: "10" },
        },
        {
          ...validBody,
          address: { ...validBody.address, city: "x".repeat(101) },
        },
        {
          ...validBody,
          address: { ...validBody.address, doorCode: "x".repeat(21) },
        },
        { ...validBody, totalPrice: 1 },
        { ...validBody, address: { ...validBody.address, floor: 3 } },
      ];

      for (const body of invalidBodies) {
        await placeOrder(cookie, body).expect(400);
      }
    });
  });

  describe("POST /api/payments/webhook", () => {
    it("marks the order as paid and keeps items added after checkout", async () => {
      const cookie = await loggedIn();
      const { variantId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, variantId);
      const placed = await placeOrder(cookie).expect(201);
      const orderId = placed.body.orderId;
      const order = await orm.em.fork().findOneOrFail(Order, orderId);

      await addToCart(cookie, variantId);

      stripe.webhooks.constructEvent.mockReturnValue({
        type: "payment_intent.succeeded",
        data: {
          object: { id: order.stripePaymentIntentId, metadata: { orderId } },
        },
      });
      const confirm = () =>
        http()
          .post("/api/payments/webhook")
          .set("stripe-signature", "test")
          .send({})
          .expect(200);
      await confirm();
      await confirm();

      const cart = await http()
        .get("/api/cart")
        .set("Cookie", cookie)
        .expect(200);
      expect(cart.body.totalQuantity).toBe(1);
      const updated = await orm.em.fork().findOneOrFail(Order, orderId);
      expect(updated.status).toBe("preparing");
      expect(updated.paidAt).toBeInstanceOf(Date);
    });
  });

  describe("delivery progress", () => {
    const now = new Date("2026-12-30T12:00:00.000Z");

    const orderPaidMinutesAgo = async (
      status: OrderStatus,
      minutes: number,
    ): Promise<string> => {
      const cookie = await loggedIn();
      const { variantId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, variantId);
      const placed = await placeOrder(cookie).expect(201);
      const orderId: string = placed.body.orderId;
      await orm.em
        .fork()
        .nativeUpdate(
          Order,
          { id: orderId },
          { status, paidAt: new Date(now.getTime() - minutes * 60_000) },
        );

      return orderId;
    };

    const statusAfterAdvance = async (
      orderId: string,
    ): Promise<OrderStatus> => {
      await app.get(OrdersService).advanceDeliveries(now);
      const order = await orm.em.fork().findOneOrFail(Order, orderId);

      return order.status;
    };

    it.each([
      ["preparing", 4, "preparing"],
      ["preparing", 5, "delivering"],
      ["delivering", 9, "delivering"],
      ["delivering", 10, "delivered"],
      ["pending_payment", 20, "pending_payment"],
      ["payment_failed", 20, "payment_failed"],
      ["cancelled", 20, "cancelled"],
      ["delivered", 20, "delivered"],
    ] as const)(
      "moves a %s order paid %i minutes ago to %s",
      async (status, minutes, expected) => {
        const orderId = await orderPaidMinutesAgo(status, minutes);

        await expect(statusAfterAdvance(orderId)).resolves.toBe(expected);
      },
    );

    it("moves an overdue order one status per run", async () => {
      const orderId = await orderPaidMinutesAgo("preparing", 20);

      await expect(statusAfterAdvance(orderId)).resolves.toBe("delivering");
      await expect(statusAfterAdvance(orderId)).resolves.toBe("delivered");
    });
  });

  describe("GET /api/orders", () => {
    it("returns the user's orders, newest first", async () => {
      const alice = await loggedIn("alice@mail.com");
      const { variantId } = await seedProduct("Margherita", 1999);
      await addToCart(alice, variantId);
      const older = await placeOrder(alice).expect(201);
      await addToCart(alice, variantId);
      const newer = await placeOrder(alice).expect(201);

      const em = orm.em.fork();
      await em.nativeUpdate(
        Order,
        { id: older.body.orderId },
        { createdAt: new Date("2026-01-01T00:00:00.000Z") },
      );

      const res = await http()
        .get("/api/orders")
        .set("Cookie", alice)
        .expect(200);

      expect(res.body).toStrictEqual([
        {
          id: newer.body.orderId,
          status: "pending_payment",
          totalPrice: 1999,
          createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T.+Z$/),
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
          items: [
            {
              name: "Margherita",
              img: "https://cdn.example.com/Margherita.png",
              size: "small",
              crust: "crust_thin",
              unitPrice: 1999,
              quantity: 1,
            },
          ],
        },
        expect.objectContaining({
          id: older.body.orderId,
          createdAt: "2026-01-01T00:00:00.000Z",
        }),
      ]);
    });

    it("does not return another user's orders", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      await addToCart(alice, (await seedProduct("Margherita", 1999)).variantId);
      await placeOrder(alice).expect(201);

      const res = await http()
        .get("/api/orders")
        .set("Cookie", bob)
        .expect(200);

      expect(res.body).toStrictEqual([]);
    });
  });

  describe("GET /api/orders/:orderId", () => {
    it("returns 404 for another user's order", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      await addToCart(alice, (await seedProduct("Margherita", 1999)).variantId);
      const placed = await placeOrder(alice).expect(201);

      await http()
        .get(`/api/orders/${placed.body.orderId}`)
        .set("Cookie", bob)
        .expect(404);
    });

    it("returns 404 for an unknown order", async () => {
      const cookie = await loggedIn();

      await http()
        .get(`/api/orders/${unknownId}`)
        .set("Cookie", cookie)
        .expect(404);
    });

    it("returns 400 for an id that is not a uuid", async () => {
      const cookie = await loggedIn();

      await http()
        .get("/api/orders/not-a-uuid")
        .set("Cookie", cookie)
        .expect(400);
    });
  });

  describe("GET /api/orders/:orderId/payment", () => {
    const placedOrderOf = async (cookie: string): Promise<string> => {
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).variantId,
      );
      const placed = await placeOrder(cookie).expect(201);

      return placed.body.orderId;
    };

    const getPayment = (cookie: string, orderId: string) =>
      http().get(`/api/orders/${orderId}/payment`).set("Cookie", cookie);

    it("returns the amount and the client secret of the stored intent", async () => {
      const cookie = await loggedIn();
      const orderId = await placedOrderOf(cookie);
      const stored = await orm.em.fork().findOneOrFail(Order, orderId);

      const res = await getPayment(cookie, orderId).expect(200);

      expect(res.body).toStrictEqual({
        amount: 1999,
        clientSecret: `${stored.stripePaymentIntentId}_secret`,
      });
      expect(stripe.paymentIntents.retrieve).toHaveBeenCalledWith(
        stored.stripePaymentIntentId,
      );
    });

    it("returns 404 for another user's order", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      const orderId = await placedOrderOf(alice);

      await getPayment(bob, orderId).expect(404);
      expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled();
    });

    it("returns 404 for an unknown order", async () => {
      const cookie = await loggedIn();

      await getPayment(cookie, unknownId).expect(404);
    });

    it("returns 409 for an order that is already paid", async () => {
      const cookie = await loggedIn();
      const orderId = await placedOrderOf(cookie);
      await orm.em
        .fork()
        .nativeUpdate(Order, { id: orderId }, { status: "preparing" });

      await getPayment(cookie, orderId).expect(409);
      expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled();
    });

    it("returns 500 for an order without a payment intent", async () => {
      const cookie = await loggedIn();
      const orderId = await placedOrderOf(cookie);
      await orm.em
        .fork()
        .nativeUpdate(Order, { id: orderId }, { stripePaymentIntentId: null });

      await getPayment(cookie, orderId).expect(500);
    });

    it("returns 400 for an id that is not a uuid", async () => {
      const cookie = await loggedIn();

      await getPayment(cookie, "not-a-uuid").expect(400);
    });
  });
});
