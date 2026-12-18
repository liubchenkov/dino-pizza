import type { EntityManager } from "@mikro-orm/core";
import { Seeder } from "@mikro-orm/seeder";

import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";

import { zlotyToGrosze } from "./data/pizzas.data.js";
import { SIDES, sideImageUrl } from "./data/sides.data.js";

const NUTRITION_UNKNOWN = {
  calories: 0,
  protein: "",
  totalFat: "",
  carbohydrates: "",
  sodium: "",
};

export class SideSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    for (const side of SIDES) {
      const existing = await em.findOne(Product, {
        category: side.category,
        name: side.name,
      });
      if (existing) {
        continue;
      }

      const product = em.create(Product, {
        category: side.category,
        name: side.name,
        description: side.description,
        img: sideImageUrl(side.imageFile),
        isVegetarian: side.isVegetarian,
        ...NUTRITION_UNKNOWN,
      });

      for (const size of side.sizes) {
        em.create(ProductVariant, {
          product,
          size: size.type,
          price: zlotyToGrosze(size.priceZloty),
          volume: size.volume,
        });
      }
    }
  }
}
