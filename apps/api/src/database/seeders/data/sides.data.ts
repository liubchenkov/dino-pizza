export type SideCategory = "breakfast" | "wings" | "milkshake";

export type SideSizeCode =
  | "portion"
  | "pieces_6"
  | "pieces_12"
  | "volume_300"
  | "volume_450";

export interface SideSizeSeed {
  type: SideSizeCode;
  priceZloty: number;
  volume: number;
}

export interface SideSeed {
  category: SideCategory;
  name: string;
  description: string;
  imageFile: string;
  isVegetarian: boolean;
  sizes: SideSizeSeed[];
}

const WEB_MENU_PATH = "/menu";

export function sideImageUrl(imageFile: string): string {
  return `${WEB_MENU_PATH}/${imageFile}`;
}

const NO_VOLUME = 0;

function portion(priceZloty: number): SideSizeSeed[] {
  return [{ type: "portion", priceZloty, volume: NO_VOLUME }];
}

function wingSizes(price6: number, price12: number): SideSizeSeed[] {
  return [
    { type: "pieces_6", priceZloty: price6, volume: NO_VOLUME },
    { type: "pieces_12", priceZloty: price12, volume: NO_VOLUME },
  ];
}

function milkshakeSizes(price300: number, price450: number): SideSizeSeed[] {
  return [
    { type: "volume_300", priceZloty: price300, volume: 0.3 },
    { type: "volume_450", priceZloty: price450, volume: 0.45 },
  ];
}

export const SIDES: SideSeed[] = [
  {
    category: "breakfast",
    name: "Omelette with Ham and Mushrooms",
    description: "Three-egg omelette, ham, mushrooms, mozzarella",
    imageFile: "omelette-ham-mushrooms.png",
    isVegetarian: false,
    sizes: portion(19.99),
  },
  {
    category: "breakfast",
    name: "Cheese Omelette",
    description: "Three-egg omelette, mozzarella, cheddar",
    imageFile: "omelette-cheese.png",
    isVegetarian: true,
    sizes: portion(16.99),
  },
  {
    category: "breakfast",
    name: "Syrniki with Berry Jam",
    description: "Cottage cheese pancakes, berry jam",
    imageFile: "syrniki-berry-jam.png",
    isVegetarian: true,
    sizes: portion(17.99),
  },
  {
    category: "breakfast",
    name: "Hash Browns",
    description: "Crispy fried potato patties",
    imageFile: "hash-browns.png",
    isVegetarian: true,
    sizes: portion(9.99),
  },
  {
    category: "wings",
    name: "Classic Chicken Wings",
    description: "Oven-baked chicken wings with spices",
    imageFile: "chicken-wings.png",
    isVegetarian: false,
    sizes: wingSizes(21.99, 39.99),
  },
  {
    category: "wings",
    name: "BBQ Chicken Wings",
    description: "Chicken wings in barbecue sauce",
    imageFile: "chicken-wings.png",
    isVegetarian: false,
    sizes: wingSizes(22.99, 41.99),
  },
  {
    category: "wings",
    name: "Spicy Chicken Wings",
    description: "Chicken wings in hot chili sauce",
    imageFile: "chicken-wings.png",
    isVegetarian: false,
    sizes: wingSizes(22.99, 41.99),
  },
  {
    category: "milkshake",
    name: "Vanilla Milkshake",
    description: "Milk, vanilla ice cream",
    imageFile: "milkshake-vanilla.png",
    isVegetarian: true,
    sizes: milkshakeSizes(12.99, 15.99),
  },
  {
    category: "milkshake",
    name: "Chocolate Milkshake",
    description: "Milk, ice cream, chocolate syrup",
    imageFile: "milkshake-chocolate.png",
    isVegetarian: true,
    sizes: milkshakeSizes(13.99, 16.99),
  },
  {
    category: "milkshake",
    name: "Strawberry Milkshake",
    description: "Milk, ice cream, strawberry syrup",
    imageFile: "milkshake-strawberry.png",
    isVegetarian: true,
    sizes: milkshakeSizes(13.99, 16.99),
  },
];
