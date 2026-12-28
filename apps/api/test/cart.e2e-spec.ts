import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";
import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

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

  const seedProduct = async (
    name: string,
    variants: { size: string; crust?: string; price: number }[],
  ): Promise<{ productId: string; variantIds: string[] }> => {
    const em = orm.em.fork();
    const product = em.create(Product, {
      category: "pizza",
      name,
      description: `${name} description`,
      img: `https://cdn.example.com/${name}.png`,
      sodium: "",
    });
    const created = variants.map((variant) =>
      em.create(ProductVariant, {
        product,
        ...variant,
        volume: 0,
        img: "https://cdn.example.com/variant.png",
        weight: 310,
        calories: 250,
        carbohydrates: 30,
      }),
    );
    await em.flush();

    return {
      productId: product.id,
      variantIds: created.map((variant) => variant.id),
    };
  };

  const seedMargherita = async () => {
    const {
      productId,
      variantIds: [smallId, largeId],
    } = await seedProduct("Margherita", [
      { size: "small", crust: "crust_traditional", price: 1999 },
      { size: "large", crust: "crust_thin", price: 4199 },
    ]);

    return { productId, smallId, largeId };
  };

  const addItem = (cookie: string, variantId: string) =>
    http().post("/api/cart/items").set("Cookie", cookie).send({ variantId });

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
    it("adds the chosen variant and returns the whole cart", async () => {
      const cookie = await loggedIn();
      const { productId, smallId } = await seedMargherita();

      const res = await addItem(cookie, smallId).expect(201);

      expect(res.body).toStrictEqual({
        items: [
          {
            id: expect.any(String),
            productId,
            name: "Margherita",
            img: "https://cdn.example.com/Margherita.png",
            size: "small",
            crust: "crust_traditional",
            unitPrice: 1999,
            quantity: 1,
            linePrice: 1999,
          },
        ],
        totalQuantity: 1,
        totalPrice: 1999,
      });
    });

    it("raises the quantity when the variant is added again", async () => {
      const cookie = await loggedIn();
      const { smallId } = await seedMargherita();

      await addItem(cookie, smallId).expect(201);
      const res = await addItem(cookie, smallId).expect(201);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0]).toMatchObject({ quantity: 2, linePrice: 3998 });
      expect(res.body).toMatchObject({ totalQuantity: 2, totalPrice: 3998 });
    });

    it("keeps two variants of one product as separate lines", async () => {
      const cookie = await loggedIn();
      const { smallId, largeId } = await seedMargherita();

      await addItem(cookie, smallId).expect(201);
      const res = await addItem(cookie, largeId).expect(201);

      expect(
        res.body.items.map((item: { size: string; crust: string }) => [
          item.size,
          item.crust,
        ]),
      ).toEqual([
        ["small", "crust_traditional"],
        ["large", "crust_thin"],
      ]);
      expect(res.body).toMatchObject({ totalQuantity: 2, totalPrice: 6198 });
    });

    it("counts every one of parallel adds (atomic upsert)", async () => {
      const cookie = await loggedIn();
      const { smallId } = await seedMargherita();

      await Promise.all(
        Array.from({ length: 10 }, () => addItem(cookie, smallId).expect(201)),
      );

      const res = await http().get("/api/cart").set("Cookie", cookie);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].quantity).toBe(10);
    });

    it("stops at 99 of one item", async () => {
      const cookie = await loggedIn();
      const { smallId } = await seedMargherita();
      const added = await addItem(cookie, smallId).expect(201);
      await http()
        .patch(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", cookie)
        .send({ quantity: 99 })
        .expect(200);

      const res = await addItem(cookie, smallId).expect(201);

      expect(res.body.items[0].quantity).toBe(99);
    });

    it("keeps items in the order they were added", async () => {
      const cookie = await loggedIn();
      const first = await seedProduct("First", [
        { size: "small", price: 1000 },
      ]);
      const second = await seedProduct("Second", [
        { size: "small", price: 2000 },
      ]);

      await addItem(cookie, second.variantIds[0]).expect(201);
      const res = await addItem(cookie, first.variantIds[0]).expect(201);

      expect(res.body.items.map((item: { name: string }) => item.name)).toEqual(
        ["Second", "First"],
      );
      expect(res.body.totalPrice).toBe(3000);
    });

    it("returns 404 for an unknown variant", async () => {
      const cookie = await loggedIn();

      await addItem(cookie, "0190a000-0000-7000-8000-000000000000").expect(404);
    });

    it("returns 400 for an invalid body", async () => {
      const cookie = await loggedIn();

      await addItem(cookie, "not-a-uuid").expect(400);
      await http()
        .post("/api/cart/items")
        .set("Cookie", cookie)
        .send({ variantId: "0190a000-0000-7000-8000-000000000000", price: 1 })
        .expect(400);
    });
  });

  describe("PATCH /api/cart/items/:itemId", () => {
    it("sets the quantity and recalculates the totals", async () => {
      const cookie = await loggedIn();
      const added = await addItem(
        cookie,
        (await seedMargherita()).smallId,
      ).expect(201);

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
      const added = await addItem(
        cookie,
        (await seedMargherita()).smallId,
      ).expect(201);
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
      const added = await addItem(
        alice,
        (await seedMargherita()).smallId,
      ).expect(201);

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
      const added = await addItem(
        cookie,
        (await seedMargherita()).smallId,
      ).expect(201);

      await http()
        .delete(`/api/cart/items/${added.body.items[0].id}`)
        .set("Cookie", cookie)
        .expect(200, emptyCart);
    });

    it("returns 404 for another user's item and keeps it", async () => {
      const alice = await loggedIn("alice@mail.com");
      const bob = await loggedIn("bob@mail.com");
      const added = await addItem(
        alice,
        (await seedMargherita()).smallId,
      ).expect(201);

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
