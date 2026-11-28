import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";
import { ProductSize } from "@/modules/products/entities/product-size.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

// "sid=abc; Path=/; ..." → "sid=abc": what a browser sends back.
const sessionCookieOf = (res: request.Response): string => {
  const header = res.headers["set-cookie"] as unknown as string[];
  return header.find((cookie) => cookie.startsWith("sid="))!.split(";")[0];
};

describe("Orders (e2e)", () => {
  let app: INestApplication<App>;
  let orm: MikroORM;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    orm = app.get(MikroORM);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await orm.schema.clear();
  });

  const http = () => request(app.getHttpServer());

  const loggedIn = async (email = "alice@mail.com"): Promise<string> => {
    const credentials = { email, password: "password123" };
    await http()
      .post("/api/auth/register")
      .send({ ...credentials, firstname: "Alice" })
      .expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);

    return sessionCookieOf(res);
  };

  // Saves a product with one size and returns the product and size ids.
  const seedProduct = async (
    name: string,
    price: number,
  ): Promise<{ productId: string; sizeId: string }> => {
    const em = orm.em.fork();
    const product = em.create(Product, {
      category: "pizza",
      name,
      description: `${name} description`,
      img: `https://cdn.example.com/${name}.png`,
      calories: 0,
      protein: "",
      totalFat: "",
      carbohydrates: "",
      sodium: "",
    });
    const size = em.create(ProductSize, {
      product,
      type: "small",
      price,
      volume: 0,
    });
    await em.flush();

    return { productId: product.id, sizeId: size.id };
  };

  const addToCart = (cookie: string, productId: string) =>
    http()
      .post("/api/cart/items")
      .set("Cookie", cookie)
      .send({ productId })
      .expect(201);

  const placeOrder = (cookie: string, body: object = validBody) =>
    http().post("/api/orders").set("Cookie", cookie).send(body);

  const validBody = {
    phone: "+48500100200",
    address: { street: "Marszałkowska", house: "10" },
  };

  const unknownId = "0190a000-0000-7000-8000-000000000000";

  describe("auth", () => {
    it("rejects a guest on every order route", async () => {
      await http().post("/api/orders").send(validBody).expect(401);
      await http().get(`/api/orders/${unknownId}`).expect(401);
    });
  });

  describe("POST /api/orders", () => {
    it("places an order from the cart and returns it by id", async () => {
      const cookie = await loggedIn();
      const { productId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, productId);
      await addToCart(cookie, productId);

      const placed = await placeOrder(cookie, {
        phone: "+48500100200",
        address: {
          street: "Marszałkowska",
          house: "10",
          apartment: "5",
          courierComment: "Ring twice",
        },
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
          street: "Marszałkowska",
          house: "10",
          apartment: "5",
          courierComment: "Ring twice",
        },
        items: [
          { name: "Margherita", size: "small", unitPrice: 1999, quantity: 2 },
        ],
      });
    });

    it("keeps the snapshot when the product price changes later", async () => {
      const cookie = await loggedIn();
      const { productId, sizeId } = await seedProduct("Margherita", 1999);
      await addToCart(cookie, productId);
      const placed = await placeOrder(cookie).expect(201);

      await orm.em
        .fork()
        .nativeUpdate(ProductSize, { id: sizeId }, { price: 9999 });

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
        (await seedProduct("Margherita", 1999)).productId,
      );
      const placed = await placeOrder(cookie).expect(201);

      const res = await http()
        .get(`/api/orders/${placed.body.orderId}`)
        .set("Cookie", cookie)
        .expect(200);
      expect(res.body.address).toStrictEqual({
        street: "Marszałkowska",
        house: "10",
        apartment: null,
        courierComment: null,
      });
    });

    it("leaves the cart as it is (it is cleared after payment)", async () => {
      const cookie = await loggedIn();
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).productId,
      );

      await placeOrder(cookie).expect(201);

      const cart = await http().get("/api/cart").set("Cookie", cookie);
      expect(cart.body.items).toHaveLength(1);
    });

    it("returns 400 for an empty cart", async () => {
      const cookie = await loggedIn();

      await placeOrder(cookie).expect(400);
    });

    it("returns 400 for a total below 2.00 zł", async () => {
      const cookie = await loggedIn();
      await addToCart(cookie, (await seedProduct("Sauce", 199)).productId);

      await placeOrder(cookie).expect(400);
    });

    it("returns 400 for an invalid body", async () => {
      const cookie = await loggedIn();
      await addToCart(
        cookie,
        (await seedProduct("Margherita", 1999)).productId,
      );
      const invalidBodies = [
        {},
        { ...validBody, phone: "123" },
        { phone: validBody.phone },
        { ...validBody, address: "Marszałkowska 10" },
        { ...validBody, address: { street: "Marszałkowska" } },
        { ...validBody, address: { street: "  ", house: "10" } },
        { ...validBody, totalPrice: 1 },
        { ...validBody, address: { ...validBody.address, floor: 3 } },
      ];

      for (const body of invalidBodies) {
        await placeOrder(cookie, body).expect(400);
      }
    });
  });

  describe("GET /api/orders/:orderId", () => {
    it("returns 404 for another user's order", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      await addToCart(alice, (await seedProduct("Margherita", 1999)).productId);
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
});
