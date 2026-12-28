import type { ProductCategoryDefinition } from "../productCatalog.types";

export const PIZZAS_CATEGORY_ID = "pizzas";
export const PIZZA_API_CATEGORY = "pizza";

export const productCategories: ProductCategoryDefinition[] = [
  {
    id: PIZZAS_CATEGORY_ID,
    title: "Пиццы",
    apiCategory: PIZZA_API_CATEGORY,
  },
  { id: "wraps", title: "Врапы и роллы", apiCategory: "wraps" },
  { id: "chicken", title: "Курица", apiCategory: "chicken" },
  { id: "potatoes", title: "Картошка", apiCategory: "potatoes" },
  { id: "snacks", title: "Закуски", apiCategory: "snacks" },
  { id: "desserts", title: "Десерты", apiCategory: "desserts" },
  { id: "drinks", title: "Напитки", apiCategory: "drinks" },
  { id: "sauces", title: "Соусы", apiCategory: "sauces" },
];
