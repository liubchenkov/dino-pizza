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

describe("Cart (e2e)", () => {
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

  // Registers a user, logs in and returns the cookie a browser would send.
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

  // Saves a pizza with one size per price and returns the product id.
  const seedProduct = async (
    name: string,
    sizes: { type: string; price: number }[],
  ): Promise<string> => {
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
    for (const size of sizes) {
      em.create(ProductSize, { product, ...size, volume: 0 });
    }
    await em.flush();

    return product.id;
  };

  const seedMargherita = () =>
    seedProduct("Margherita", [
      { type: "large", price: 4199 },
      { type: "small", price: 1999 },
    ]);

  const addItem = (cookie: string, productId: string) =>
    http().post("/api/cart/items").set("Cookie", cookie).send({ productId });

  const emptyCart = { items: [], totalQuantity: 0, totalPrice: 0 };

  describe("auth", () => {
    it("rejects a guest on every cart route", async () => {
      const itemPath = "/api/cart/items/0190a000-0000-7000-8000-000000000000";

      await http().get("/api/cart").expect(401);
      await http().post("/api/cart/items").send({}).expect(401);
      await http().patch(itemPath).send({ quantity: 2 }).expect(401);
      await http().delete(itemPath).expect(401);
    });
  });

  describe("GET /api/cart", () => {
    it("returns an empty cart for a new user", async () => {
      const cookie = await loggedIn();

      await http()
        .get("/api/cart")
        .set("Cookie", cookie)
        .expect(200, emptyCart);
    });
  });

  describe("POST /api/cart/items", () => {
    it("adds the cheapest size and returns the whole cart", async () => {
      const cookie = await loggedIn();
      const productId = await seedMargherita();

      const res = await addItem(cookie, productId).expect(201);

      expect(res.body).toStrictEqual({
        items: [
          {
            id: expect.any(String),
            productId,
            name: "Margherita",
            img: "https://cdn.example.com/Margherita.png",
            size: "small",
            unitPrice: 1999,
            quantity: 1,
            linePrice: 1999,
          },
        ],
        totalQuantity: 1,
        totalPrice: 1999,
      });
    });

    it("raises the quantity when the product is added again", async () => {
      const cookie = await loggedIn();
      const productId = await seedMargherita();

      await addItem(cookie, productId).expect(201);
      const res = await addItem(cookie, productId).expect(201);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0]).toMatchObject({ quantity: 2, linePrice: 3998 });
      expect(res.body).toMatchObject({ totalQuantity: 2, totalPrice: 3998 });
    });

    it("counts every one of parallel adds (atomic upsert)", async () => {
      const cookie = await loggedIn();
      const productId = await seedMargherita();

      await Promise.all(
        Array.from({ length: 10 }, () =>
          addItem(cookie, productId).expect(201),
        ),
      );

      const res = await http().get("/api/cart").set("Cookie", cookie);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].quantity).toBe(10);
    });

    it("stops at 99 of one item", async () => {
      const cookie = await loggedIn();
      const productId = await seedMargherita();
      const added = await addItem(cookie, productId).expect(201);
      await http()
        .patch(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", cookie)
        .send({ quantity: 99 })
        .expect(200);

      const res = await addItem(cookie, productId).expect(201);

      expect(res.body.items[0].quantity).toBe(99);
    });

    it("keeps items in the order they were added", async () => {
      const cookie = await loggedIn();
      const first = await seedProduct("First", [
        { type: "small", price: 1000 },
      ]);
      const second = await seedProduct("Second", [
        { type: "small", price: 2000 },
      ]);

      await addItem(cookie, second).expect(201);
      const res = await addItem(cookie, first).expect(201);

      expect(res.body.items.map((item: { name: string }) => item.name)).toEqual(
        ["Second", "First"],
      );
      expect(res.body.totalPrice).toBe(3000);
    });

    it("returns 404 for an unknown product", async () => {
      const cookie = await loggedIn();

      await addItem(cookie, "0190a000-0000-7000-8000-000000000000").expect(404);
    });

    it("returns 404 for a product without sizes", async () => {
      const cookie = await loggedIn();
      const productId = await seedProduct("Unpriced", []);

      await addItem(cookie, productId).expect(404);
    });

    it("returns 400 for an invalid body", async () => {
      const cookie = await loggedIn();

      await addItem(cookie, "not-a-uuid").expect(400);
      await http()
        .post("/api/cart/items")
        .set("Cookie", cookie)
        .send({ productId: "0190a000-0000-7000-8000-000000000000", price: 1 })
        .expect(400);
    });
  });

  describe("PATCH /api/cart/items/:itemId", () => {
    it("sets the quantity and recalculates the totals", async () => {
      const cookie = await loggedIn();
      const added = await addItem(cookie, await seedMargherita()).expect(201);

      const res = await http()
        .patch(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", cookie)
        .send({ quantity: 3 })
        .expect(200);

      expect(res.body.items[0]).toMatchObject({ quantity: 3, linePrice: 5997 });
      expect(res.body).toMatchObject({ totalQuantity: 3, totalPrice: 5997 });
    });

    it("returns 400 for a quantity out of 1..99", async () => {
      const cookie = await loggedIn();
      const added = await addItem(cookie, await seedMargherita()).expect(201);
      const path = `/api/cart/items/${added.body.items[0].id}`;

      for (const quantity of [0, 100, 1.5]) {
        await http()
          .patch(path)
          .set("Cookie", cookie)
          .send({ quantity })
          .expect(400);
      }
    });

    it("returns 404 for another user's item", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      const added = await addItem(alice, await seedMargherita()).expect(201);

      await http()
        .patch(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", bob)
        .send({ quantity: 5 })
        .expect(404);

      const res = await http().get("/api/cart").set("Cookie", alice);
      expect(res.body.items[0].quantity).toBe(1);
    });
  });

  describe("DELETE /api/cart/items/:itemId", () => {
    it("removes the item", async () => {
      const cookie = await loggedIn();
      const added = await addItem(cookie, await seedMargherita()).expect(201);

      await http()
        .delete(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", cookie)
        .expect(200, emptyCart);
    });

    it("returns 404 for another user's item and keeps it", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      const added = await addItem(alice, await seedMargherita()).expect(201);

      await http()
        .delete(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", bob)
        .expect(404);

      const res = await http().get("/api/cart").set("Cookie", alice);
      expect(res.body.items).toHaveLength(1);
    });

    it("returns 400 for an id that is not a uuid", async () => {
      const cookie = await loggedIn();

      await http()
        .delete("/api/cart/items/not-a-uuid")
        .set("Cookie", cookie)
        .expect(400);
    });
  });
});
