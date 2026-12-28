import type { EntityManager } from "@mikro-orm/core";
import { Seeder } from "@mikro-orm/seeder";

import { ProductIngredient } from "@/modules/products/entities/product-ingredient.entity.js";
import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

import { PIZZAS } from "./data/pizzas.data.js";
import {
  type ProductSeed,
  toppingImageUrl,
  zlotyToGrosze,
} from "./data/product-seed.js";
import { SIDES } from "./data/sides.data.js";
import { TOPPINGS } from "./data/toppings.data.js";

const SODIUM_UNKNOWN = "";

export class ProductSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    await em.transactional(async (transactionEm) => {
      await transactionEm.nativeDelete(Product, {});

      for (const productSeed of [...PIZZAS, ...SIDES]) {
        this.createProduct(transactionEm, productSeed);
      }
    });
  }

  private createProduct(em: EntityManager, productSeed: ProductSeed): void {
    const product = em.create(Product, {
      category: productSeed.category,
      name: productSeed.name,
      description: productSeed.description,
      img: productSeed.image,
      allergens: productSeed.allergens,
      isVegetarian: productSeed.isVegetarian,
      sodium: SODIUM_UNKNOWN,
    });

    for (const { priceZloty, image, ...variantSeed } of productSeed.variants) {
      em.create(ProductVariant, {
        ...variantSeed,
        product,
        price: zlotyToGrosze(priceZloty),
        img: image,
      });
    }

    for (const toppingCode of productSeed.toppings) {
      const topping = TOPPINGS[toppingCode];
      em.create(ProductIngredient, {
        product,
        type: toppingCode,
        price: zlotyToGrosze(topping.priceZloty),
        img: toppingImageUrl(topping.imageKey),
      });
    }
  }
}
