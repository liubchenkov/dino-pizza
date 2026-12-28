import type { ProductResponse } from "@dino-pizza/types";

import type { Product } from "../productCatalog.types";
import { PIZZA_API_CATEGORY } from "./productCategories";

/** API product → card data. One badge per card: the first flag that is set. */
export function toProduct(product: ProductResponse): Product {
  return {
    id: product.id,
    title: product.name,
    priceFrom: product.priceFrom,
    imageUrl: product.img,
    isPizza: product.category === PIZZA_API_CATEGORY,
    isVegetarian: product.isVegetarian,
    badge: getBadge(product),
  };
}

function getBadge(product: ProductResponse): string | undefined {
  if (product.isHit) {
    return "хит";
  }

  if (product.isNovelty) {
    return "новинка";
  }

  return undefined;
}
