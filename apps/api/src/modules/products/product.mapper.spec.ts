import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";

import { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import { ProductResponseDto } from "./dto/product-response.dto.js";
import { ProductVariantResponseDto } from "./dto/product-variant-response.dto.js";
import { Product } from "./entities/product.entity.js";
import { ProductMapper } from "./product.mapper.js";

describe("ProductMapper", () => {
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await MikroORM.init(
      createOrmConfig("postgresql://unused@localhost/unused"),
    );
  });

  afterAll(async () => {
    await orm.close();
  });

  function makeProduct(data: Partial<Product> = {}): Product {
    return orm.em.fork().create(Product, {
      category: "pizza",
      name: "Margherita",
      description: "Tomato sauce, mozzarella",
      img: "https://cdn.example.com/margherita.png",
      calories: 250,
      protein: "10 g",
      totalFat: "9 g",
      carbohydrates: "30 g",
      sodium: "500 mg",
      priceFrom: 1999,
      ...data,
    });
  }

  describe("toResponse", () => {
    it("returns exactly the menu fields", () => {
      const product = makeProduct({ isVegetarian: true });

      const result = ProductMapper.toResponse(product);

      expect(result).toStrictEqual(
        Object.assign(new ProductResponseDto(), {
          id: product.id,
          category: "pizza",
          name: "Margherita",
          description: "Tomato sauce, mozzarella",
          img: "https://cdn.example.com/margherita.png",
          priceFrom: 1999,
          isVegetarian: true,
          isGlutenFree: false,
          isNovelty: false,
          isHit: false,
        }),
      );
    });

    it("leaves out nutrition and allergens", () => {
      const product = makeProduct({ allergens: ["gluten"] });

      const result = ProductMapper.toResponse(product);

      for (const field of [
        "calories",
        "protein",
        "totalFat",
        "carbohydrates",
        "sodium",
        "allergens",
      ]) {
        expect(result).not.toHaveProperty(field);
      }
    });
  });

  describe("toResponseArray", () => {
    it("maps every product in the list, keeping the order", () => {
      const first = makeProduct({ name: "Margherita" });
      const second = makeProduct({ name: "Pepperoni" });

      const result = ProductMapper.toResponseArray([first, second]);

      expect(result).toEqual([
        expect.any(ProductResponseDto),
        expect.any(ProductResponseDto),
      ]);
      expect(result.map((product) => product.name)).toEqual([
        "Margherita",
        "Pepperoni",
      ]);
    });

    it("returns an empty array for an empty list", () => {
      expect(ProductMapper.toResponseArray([])).toEqual([]);
    });
  });

  describe("toDetailsResponse", () => {
    it("returns the menu fields with the variants", () => {
      const product = orm.em.fork().create(Product, {
        category: "pizza",
        name: "Margherita",
        description: "Tomato sauce, mozzarella",
        img: "https://cdn.example.com/margherita.png",
        calories: 250,
        protein: "10 g",
        totalFat: "9 g",
        carbohydrates: "30 g",
        sodium: "500 mg",
        priceFrom: 1999,
      });
      const result = ProductMapper.toDetailsResponse(product, [
        {
          id: "variant-1",
          size: "small",
          crust: "crust_traditional",
          price: 1999,
        },
        { id: "variant-2", size: "large", crust: "crust_thin", price: 4199 },
      ]);

      expect(result).toStrictEqual(
        Object.assign(new ProductDetailsResponseDto(), {
          id: product.id,
          category: "pizza",
          name: "Margherita",
          description: "Tomato sauce, mozzarella",
          img: "https://cdn.example.com/margherita.png",
          priceFrom: 1999,
          isVegetarian: false,
          isGlutenFree: false,
          isNovelty: false,
          isHit: false,
          variants: [
            Object.assign(new ProductVariantResponseDto(), {
              id: "variant-1",
              size: "small",
              crust: "crust_traditional",
              price: 1999,
            }),
            Object.assign(new ProductVariantResponseDto(), {
              id: "variant-2",
              size: "large",
              crust: "crust_thin",
              price: 4199,
            }),
          ],
        }),
      );
    });
  });
});
