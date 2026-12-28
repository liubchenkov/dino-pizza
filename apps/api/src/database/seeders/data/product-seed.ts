import type { ToppingCode } from "./toppings.data.js";

const DODO_IMAGE_HOST = "https://media.dodostatic.com/image";
const WEB_MENU_PATH = "/menu";

export type ProductCategoryCode =
  | "pizza"
  | "wraps"
  | "chicken"
  | "potatoes"
  | "snacks"
  | "desserts"
  | "drinks"
  | "sauces";

export type PizzaCrustCode = "crust_traditional" | "crust_thin";

export interface ProductVariantSeed {
  size: string;
  crust: PizzaCrustCode | null;
  priceZloty: number;
  weight: number;
  volume: number;
  calories: number;
  protein: number | null;
  totalFat: number | null;
  carbohydrates: number;
  image: string;
}

export interface ProductSeed {
  category: ProductCategoryCode;
  name: string;
  description: string;
  image: string;
  isVegetarian: boolean;
  allergens: string[];
  variants: ProductVariantSeed[];
  toppings: ToppingCode[];
}

export function dodoImageUrl(imageKey: string): string {
  return `${DODO_IMAGE_HOST}/r:584x584/${imageKey}.png`;
}

export function toppingImageUrl(imageKey: string): string {
  return `${DODO_IMAGE_HOST}/r:292x292/${imageKey}.png`;
}

export function webMenuImageUrl(imageFile: string): string {
  return `${WEB_MENU_PATH}/${imageFile}`;
}

export function zlotyToGrosze(zloty: number): number {
  return Math.round(zloty * 100);
}
