import type { ProductResponse } from "@khrumko-pizza/types";

import type { Product } from "../productCatalog.types";

/** API product → card data. One badge per card: the first flag that is set. */
export function toProduct(product: ProductResponse): Product {
  return {
    id: product.id,
    title: product.name,
    priceFrom: product.priceFrom,
    imageUrl: product.img,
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

  if (product.isVegetarian) {
    return "вегетарианская";
  }

  return undefined;
}
