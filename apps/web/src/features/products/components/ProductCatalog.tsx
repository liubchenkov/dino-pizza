import { Suspense } from "react";

import {
  PIZZAS_CATEGORY_ID,
  productCategories,
} from "../lib/productCategories";
import { toProduct } from "../lib/toProduct";
import { productsApi } from "../products.api";
import type { ProductActionRenderer, ProductCategory } from "../products.types";
import { ProductBanner } from "./ProductBanner";
import { ProductCatalogSkeleton } from "./ProductCatalogSkeleton";
import { ProductSection } from "./ProductSection";

const API_PIZZA_CATEGORY = "pizza";

type ProductCatalogProps = {
  renderProductAction?: ProductActionRenderer;
};

export function ProductCatalog({ renderProductAction }: ProductCatalogProps) {
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      <ProductCatalogContent renderProductAction={renderProductAction} />
    </Suspense>
  );
}

async function ProductCatalogContent({
  renderProductAction,
}: ProductCatalogProps) {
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
          renderProductAction={renderProductAction}
          aside={
            category.id === PIZZAS_CATEGORY_ID ? <ProductBanner /> : undefined
          }
        />
      ))}
    </div>
  );
}
