import { MikroORM } from "@mikro-orm/postgresql";

import { createOrmConfig } from "@/database/orm.config.js";
import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";
import { User } from "@/modules/users/user.entity.js";

import { CartItem } from "./cart-item.entity.js";
import type { CartItemWithProduct } from "./cart-item.repository.js";
import { CartMapper } from "./cart.mapper.js";
import { CartItemResponseDto } from "./dto/cart-item-response.dto.js";
import { CartResponseDto } from "./dto/cart-response.dto.js";

describe("CartMapper", () => {
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await MikroORM.init(
      createOrmConfig("postgresql://unused@localhost/unused"),
    );
  });

  afterAll(async () => {
    await orm.close();
  });

  function makeItem(): CartItemWithProduct {
    const em = orm.em.fork();
    const user = em.create(User, { firstName: "Alice", email: "a@mail.com" });
    const product = em.create(Product, {
      category: "pizza",
      name: "Margherita",
      description: "Tomato sauce, mozzarella",
      img: "https://cdn.example.com/margherita.png",
      sodium: "500 mg",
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

    return em.create(CartItem, {
      user,
      variant,
      quantity: 3,
    }) as CartItemWithProduct;
  }

  describe("toResponse", () => {
    it("flattens each item and passes the totals through", () => {
      const item = makeItem();

      const result = CartMapper.toResponse([item], {
        totalQuantity: 3,
        totalPrice: 5997,
      });

      expect(result).toStrictEqual(
        Object.assign(new CartResponseDto(), {
          items: [
            Object.assign(new CartItemResponseDto(), {
              id: item.id,
              productId: item.variant.getEntity().product.id,
              name: "Margherita",
              img: "https://cdn.example.com/margherita.png",
              size: "small",
              crust: "crust_thin",
              unitPrice: 1999,
              quantity: 3,
              linePrice: 5997,
            }),
          ],
          totalQuantity: 3,
          totalPrice: 5997,
        }),
      );
    });

    it("returns an empty cart for no items", () => {
      expect(
        CartMapper.toResponse([], { totalQuantity: 0, totalPrice: 0 }),
      ).toStrictEqual(
        Object.assign(new CartResponseDto(), {
          items: [],
          totalQuantity: 0,
          totalPrice: 0,
        }),
      );
    });
  });
});
