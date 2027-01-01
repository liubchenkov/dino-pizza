import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";
import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

describe("Products (e2e)", () => {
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

  // Saves a pizza with one variant per price; no prices → no variants.
  const seedProduct = async (name: string, sizePrices: number[]) => {
    const em = orm.em.fork();
    const product = em.create(Product, {
      category: "pizza",
      name,
      description: `${name} description`,
      img: `https://cdn.example.com/${name}.png`,
      sodium: "",
    });
    sizePrices.forEach((price, index) =>
      em.create(ProductVariant, {
        product,
        size: `size-${index}`,
        price,
        volume: 0,
        img: `https://cdn.example.com/${name}-${index}.png`,
        weight: 310,
        calories: 250,
        carbohydrates: 30,
      }),
    );
    await em.flush();

    return product.id;
  };

  describe("GET /api/products", () => {
    it("is public and returns the menu fields with the lowest variant price", async () => {
      await seedProduct("Margherita", [4199, 1999, 3099]);

      const res = await http().get("/api/products").expect(200);

      expect(res.body).toStrictEqual([
        {
          id: expect.any(String),
          category: "pizza",
          name: "Margherita",
          description: "Margherita description",
          img: "https://cdn.example.com/Margherita.png",
          priceFrom: 1999,
          isVegetarian: false,
          isGlutenFree: false,
          isNovelty: false,
          isHit: false,
        },
      ]);
    });

    it("keeps the order the products were added in", async () => {
      await seedProduct("First", [1000]);
      await seedProduct("Second", [1000]);
      await seedProduct("Third", [1000]);

      const res = await http().get("/api/products").expect(200);

      expect(res.body.map((product: { name: string }) => product.name)).toEqual(
        ["First", "Second", "Third"],
      );
    });

    it("leaves out products without variants: they have no price", async () => {
      await seedProduct("Priced", [1999]);
      await seedProduct("Unpriced", []);

      const res = await http().get("/api/products").expect(200);

      expect(res.body.map((product: { name: string }) => product.name)).toEqual(
        ["Priced"],
      );
    });

    it("returns an empty list when there are no products", async () => {
      await http().get("/api/products").expect(200, []);
    });
  });

  describe("GET /api/products/:id", () => {
    it("is public and returns the product with its variants, cheapest first", async () => {
      const id = await seedProduct("Margherita", [4199, 1999]);

      const res = await http().get(`/api/products/${id}`).expect(200);

      expect(res.body).toStrictEqual({
        id,
        category: "pizza",
        name: "Margherita",
        description: "Margherita description",
        img: "https://cdn.example.com/Margherita.png",
        priceFrom: 1999,
        isVegetarian: false,
        isGlutenFree: false,
        isNovelty: false,
        isHit: false,
        variants: [
          {
            id: expect.any(String),
            size: "size-1",
            crust: null,
            price: 1999,
            img: "https://cdn.example.com/Margherita-1.png",
          },
          {
            id: expect.any(String),
            size: "size-0",
            crust: null,
            price: 4199,
            img: "https://cdn.example.com/Margherita-0.png",
          },
        ],
      });
    });

    it("leaves out the variants of other products", async () => {
      const id = await seedProduct("Margherita", [1999]);
      await seedProduct("Pepperoni", [999]);

      const res = await http().get(`/api/products/${id}`).expect(200);

      expect(
        res.body.variants.map((variant: { price: number }) => variant.price),
      ).toEqual([1999]);
    });

    it("returns 404 for an unknown product", async () => {
      await http()
        .get("/api/products/0190a000-0000-7000-8000-000000000000")
        .expect(404);
    });

    it("returns 404 for a product without variants", async () => {
      const id = await seedProduct("Unpriced", []);

      await http().get(`/api/products/${id}`).expect(404);
    });

    it("returns 400 for an invalid id", async () => {
      await http().get("/api/products/not-a-uuid").expect(400);
    });
  });
});
