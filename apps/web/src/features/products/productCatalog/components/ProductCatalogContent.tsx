import { productsApi } from "../../api/products.api";
import { productCategories } from "../helpers/productCategories";
import { toProduct } from "../helpers/toProduct";
import type { ProductCategory } from "../productCatalog.types";
import { ProductSection } from "./ProductSection";

export async function ProductCatalogContent() {
  const products = await productsApi.getProducts();

  const categories: ProductCategory[] = productCategories.map((category) => ({
    id: category.id,
    title: category.title,
    items: products
      .filter((product) => product.category === category.apiCategory)
      .map(toProduct),
  }));

  return (
    <div className="flex flex-col gap-12">
      {categories.map((category) => (
        <ProductSection key={category.id} category={category} />
      ))}
    </div>
  );
}
