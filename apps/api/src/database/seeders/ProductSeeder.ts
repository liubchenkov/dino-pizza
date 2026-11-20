import type { EntityManager } from "@mikro-orm/core";
import { Seeder } from "@mikro-orm/seeder";

import { ProductIngredient } from "@/modules/products/entities/product-ingredient.entity.js";
import { ProductOption } from "@/modules/products/entities/product-option.entity.js";
import { ProductSize } from "@/modules/products/entities/product-size.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

import {
  PIZZAS,
  type PizzaSizeCode,
  pizzaImageUrl,
  TOPPINGS,
  toppingImageUrl,
  zlotyToGrosze,
} from "./data/pizzas.data.js";

const PIZZA_CATEGORY = "pizza";

/**
 * The columns are NOT NULL, but the source has no nutrition data.
 * Zeros and empty strings mean "unknown", not "zero calories".
 */
const NUTRITION_UNKNOWN = {
  calories: 0,
  protein: "",
  totalFat: "",
  carbohydrates: "",
  sodium: "",
};

/** `volume` is liters for drinks; a pizza has none. */
const PIZZA_VOLUME = 0;

/** Crust choice does not change the price on the site. */
const CRUST_PRICE = 0;

export class ProductSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    for (const pizza of PIZZAS) {
      // Idempotent: a re-run skips pizzas that are already in the database.
      const existing = await em.findOne(Product, {
        category: PIZZA_CATEGORY,
        name: pizza.name,
      });
      if (existing) {
        continue;
      }

      const product = em.create(Product, {
        category: PIZZA_CATEGORY,
        name: pizza.name,
        description: pizza.description,
        img: pizzaImageUrl(pizza.imageKey),
        isVegetarian: pizza.isVegetarian,
        ...NUTRITION_UNKNOWN,
      });

      for (const [sizeCode, priceZloty] of Object.entries(
        pizza.priceZlotyBySize,
      ) as [PizzaSizeCode, number][]) {
        em.create(ProductSize, {
          product,
          type: sizeCode,
          price: zlotyToGrosze(priceZloty),
          volume: PIZZA_VOLUME,
        });
      }

      for (const crustCode of pizza.crusts) {
        em.create(ProductOption, {
          product,
          type: crustCode,
          price: CRUST_PRICE,
        });
      }

      for (const toppingCode of pizza.toppings) {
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
}
