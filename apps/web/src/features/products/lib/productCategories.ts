import type { ProductCategory } from "../products.types";

/** Section id of the pizzas: their items come from the API. */
export const PIZZAS_CATEGORY_ID = "pizzas";

// Menu sections. Only pizzas exist in the API so far; a new category is
// added here together with its products in the API.
export const productCategories: ProductCategory[] = [
  {
    id: PIZZAS_CATEGORY_ID,
    title: "Пиццы",
    // Loaded from GET /api/products in ProductCatalog.
    items: [],
  },
];
