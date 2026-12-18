import type { ProductCategoryDefinition } from "../productCatalog.types";

export const PIZZAS_CATEGORY_ID = "pizzas";

export const productCategories: ProductCategoryDefinition[] = [
  { id: PIZZAS_CATEGORY_ID, title: "Пиццы", apiCategory: "pizza" },
  { id: "breakfasts", title: "Завтраки", apiCategory: "breakfast" },
  { id: "wings", title: "Крылышки", apiCategory: "wings" },
  { id: "milkshakes", title: "Милкшейки", apiCategory: "milkshake" },
];
