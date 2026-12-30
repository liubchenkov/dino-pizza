import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";

import { ProductDetailsResponseDto } from "./dto/product-details-response.dto.js";
import { ProductResponseDto } from "./dto/product-response.dto.js";
import { ProductVariantResponseDto } from "./dto/product-variant-response.dto.js";
import { ProductVariant } from "./entities/product-variant.entity.js";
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

    it("leaves out sodium and allergens", () => {
      const product = makeProduct({ allergens: ["gluten"] });

      const result = ProductMapper.toResponse(product);

      for (const field of ["sodium", "allergens"]) {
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
      const product = makeProduct();
      const nutrition = {
        volume: 0,
        weight: 310,
        calories: 250,
        carbohydrates: 30,
      };
      const em = orm.em.fork();
      const small = em.create(ProductVariant, {
        ...nutrition,
        product,
        size: "small",
        crust: "crust_traditional",
        price: 1999,
        img: "https://cdn.example.com/small.png",
      });
      const large = em.create(ProductVariant, {
        ...nutrition,
        product,
        size: "large",
        crust: "crust_thin",
        price: 4199,
        img: "https://cdn.example.com/large-thin.png",
      });

      const result = ProductMapper.toDetailsResponse(product, [small, large]);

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
              id: small.id,
              size: "small",
              crust: "crust_traditional",
              price: 1999,
              img: "https://cdn.example.com/small.png",
            }),
            Object.assign(new ProductVariantResponseDto(), {
              id: large.id,
              size: "large",
              crust: "crust_thin",
              price: 4199,
              img: "https://cdn.example.com/large-thin.png",
            }),
          ],
        }),
      );
    });
  });
});
