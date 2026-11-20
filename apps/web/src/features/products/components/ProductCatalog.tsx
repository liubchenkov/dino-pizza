import { Suspense } from "react";

import {
  PIZZAS_CATEGORY_ID,
  productCategories,
} from "../lib/productCategories";
import { toProduct } from "../lib/toProduct";
import { productsApi } from "../products.api";
import type { ProductCategory } from "../products.types";
import { ProductBanner } from "./ProductBanner";
import { ProductCatalogSkeleton } from "./ProductCatalogSkeleton";
import { ProductSection } from "./ProductSection";

/** `category` of a pizza in the API. */
const API_PIZZA_CATEGORY = "pizza";

// The pizzas come from the API at request time (not cached: the menu is
// always fresh, and the build needs no running API), so the catalog
// streams in behind a skeleton. The other categories are still static.
export function ProductCatalog() {
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      <ProductCatalogContent />
    </Suspense>
  );
}

async function ProductCatalogContent() {
  const products = await productsApi.getProducts();
  const pizzas = products
    .filter((product) => product.category === API_PIZZA_CATEGORY)
    .map(toProduct);

  const categories: ProductCategory[] = productCategories.map((category) =>
    category.id === PIZZAS_CATEGORY_ID
      ? { ...category, items: pizzas }
      : category,
  );

  return (
    <div className="flex flex-col gap-12">
      {categories.map((category) => (
        <ProductSection
          key={category.id}
          category={category}
          aside={
            category.id === PIZZAS_CATEGORY_ID ? <ProductBanner /> : undefined
          }
        />
      ))}
    </div>
  );
}
