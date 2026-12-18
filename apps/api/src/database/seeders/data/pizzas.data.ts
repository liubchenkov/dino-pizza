/**
 * Demo pizzas taken from dodopizza.pl (Warsaw, Aleja Jana Pawła II 18),
 * first 8 items of the Pizza section, 2026-11-20.
 *
 * What is real and what is not:
 * - name, description, images, available crusts, toppings: from the site;
 * - price for 20 cm ("from ..." on the menu) and 30 cm (default config on
 *   the product page): from the site, box fee included;
 * - price for 25 cm and 35 cm: ESTIMATED (25 = between 20 and 30,
 *   35 = 30 + the 25→30 step), the site does not show them without the
 *   menu API;
 * - nutrition: unknown, see NUTRITION_UNKNOWN in the seeder.
 */

const MEDIA_HOST = "https://media.dodostatic.com/image";

export function pizzaImageUrl(imageKey: string): string {
  return `${MEDIA_HOST}/r:520x520/${imageKey}.png`;
}

export function toppingImageUrl(imageKey: string): string {
  return `${MEDIA_HOST}/r:292x292/${imageKey}.png`;
}

/** Złoty → grosze: money is stored as an integer in minor units. */
export function zlotyToGrosze(zloty: number): number {
  return Math.round(zloty * 100);
}

export type PizzaSizeCode = "small" | "medium" | "large" | "xlarge";
export type PizzaCrustCode = "crust_traditional" | "crust_thin";

export const PIZZA_SIZES_BY_CRUST: Record<PizzaCrustCode, PizzaSizeCode[]> = {
  crust_traditional: ["small", "medium", "large", "xlarge"],
  crust_thin: ["medium", "large", "xlarge"],
};

/** Diameter of each size code, for reference: the schema has no column for it. */
export const PIZZA_DIAMETER_CM: Record<PizzaSizeCode, number> = {
  small: 20,
  medium: 25,
  large: 30,
  xlarge: 35,
};

export interface ToppingSeed {
  priceZloty: number;
  imageKey: string;
}

/** The same price for every pizza and every size on the site. */
export const TOPPINGS = {
  italian_herbs: {
    priceZloty: 0.19,
    imageKey: "11ee7f0ce459f48fbba3bb9cb04ab768",
  },
  granulated_garlic: {
    priceZloty: 0.19,
    imageKey: "11ee7f0ce476667ab7001b26764e1f2b",
  },
  roasted_onion: {
    priceZloty: 4.99,
    imageKey: "11eefd5bea54cb209f509bad3823f385",
  },
  red_onion: { priceZloty: 4.99, imageKey: "11ee7f0ce3959c58abf4bc8623a85a7e" },
  mushrooms: { priceZloty: 4.99, imageKey: "11ef19b330e1b4179044813b4e93f94f" },
  jalapeno: { priceZloty: 4.99, imageKey: "11ee7f0ce43de275b23cc278bc7894de" },
  corn: { priceZloty: 4.99, imageKey: "11ee7f0ce4ed9e0c91385d20853c0c9d" },
  green_peppers: {
    priceZloty: 4.99,
    imageKey: "11ee7f0ce3b7a86f87af08e4ac4ecbb8",
  },
  pineapple: { priceZloty: 4.99, imageKey: "11ee7f0ce403b24e9de8988b41e3b29e" },
  tomatoes: { priceZloty: 4.99, imageKey: "11ee7f0ce5088dd98e3608a39ce8deab" },
  cherry_tomatoes: {
    priceZloty: 4.99,
    imageKey: "11ee7f0ce3e80ff88731ad8ad42fe238",
  },
  parmesan: { priceZloty: 4.99, imageKey: "11ee7f0ce4904086a367b4c82e0ab549" },
  chicken: { priceZloty: 5.99, imageKey: "11ee7f0ce35cb913b78843105007a70d" },
  cheddar: { priceZloty: 5.99, imageKey: "11ee7f0ce4a7cf5c85e2e2b276c133a8" },
  ham: { priceZloty: 6.99, imageKey: "11ee7f0ce30d7b0a9265f70e04fb487e" },
  pepperoni: { priceZloty: 6.99, imageKey: "11ee7f0ce2b235d8abac964e56c6b954" },
  bacon: { priceZloty: 6.99, imageKey: "11ef19b32a028974ad27561afcad5011" },
  mozzarella: {
    priceZloty: 7.99,
    imageKey: "11eefd519871e0be877cc739b3d945bb",
  },
  blue_cheese: {
    priceZloty: 7.99,
    imageKey: "11ee7f0ce2ea925780fe2c24bff2ee41",
  },
} satisfies Record<string, ToppingSeed>;

export type ToppingCode = keyof typeof TOPPINGS;

const ALL_TOPPINGS = Object.keys(TOPPINGS) as ToppingCode[];

/** Super Meaty is the only one of the 8 without these three on the site. */
const ALL_TOPPINGS_EXCEPT_SUPER_MEATY_GAPS = ALL_TOPPINGS.filter(
  (code) => !["roasted_onion", "cherry_tomatoes", "parmesan"].includes(code),
);

export interface PizzaSeed {
  name: string;
  description: string;
  imageKey: string;
  /** Derived from the ingredients: the site has no vegetarian badge. */
  isVegetarian: boolean;
  priceZlotyBySize: Record<PizzaSizeCode, number>;
  crusts: PizzaCrustCode[];
  toppings: ToppingCode[];
}

export const PIZZAS: PizzaSeed[] = [
  {
    name: "Super Meaty",
    description:
      "Tomato sauce, mozzarella cheese, pepperoni, bacon, chicken, pulled beef, honey-mustard sauce",
    imageKey: "01a19b4e78d072bdbc5087a9809a0367",
    isVegetarian: false,
    priceZlotyBySize: {
      small: 29.99,
      medium: 44.99,
      large: 59.99,
      xlarge: 74.99,
    },
    crusts: ["crust_traditional", "crust_thin"],
    toppings: ALL_TOPPINGS_EXCEPT_SUPER_MEATY_GAPS,
  },
  {
    name: "Bacon and Mushrooms",
    description: "Tomato sauce, mozzarella, bacon, mushrooms, red onion",
    imageKey: "019eff5782c7757f83d0124ac059a0a5",
    isVegetarian: false,
    priceZlotyBySize: {
      small: 21.99,
      medium: 34.99,
      large: 46.99,
      xlarge: 58.99,
    },
    crusts: ["crust_traditional", "crust_thin"],
    toppings: ALL_TOPPINGS,
  },
  {
    name: "Margherita Classic",
    description: "Tomato sauce, extra portion of mozzarella.",
    imageKey: "019d0b26f2b579298797911d6fdda800",
    isVegetarian: true,
    priceZlotyBySize: {
      small: 19.99,
      medium: 30.99,
      large: 41.99,
      xlarge: 52.99,
    },
    crusts: ["crust_traditional"],
    toppings: ALL_TOPPINGS,
  },
  {
    name: "Creamy Mushroom",
    description: "Cream sauce, mozzarella, double portion of mushrooms.",
    imageKey: "11eec402222096ed995052422450f685",
    isVegetarian: true,
    priceZlotyBySize: {
      small: 19.99,
      medium: 30.99,
      large: 41.99,
      xlarge: 52.99,
    },
    crusts: ["crust_traditional"],
    toppings: ALL_TOPPINGS,
  },
  {
    name: "Ham and Cheese",
    description: "Cream sauce, extra mozzarella, ham",
    imageKey: "11ee87499f9a4542a46933a1b5fd8a0f",
    isVegetarian: false,
    priceZlotyBySize: {
      small: 21.99,
      medium: 34.99,
      large: 46.99,
      xlarge: 58.99,
    },
    crusts: ["crust_traditional"],
    toppings: ALL_TOPPINGS,
  },
  {
    name: "Pepperoni Fresh",
    description: "Tomato sauce, mozzarella, pepperoni, sweet green pepper.",
    imageKey: "11ee8739e55f5bce89e33c950e9f9698",
    isVegetarian: false,
    priceZlotyBySize: {
      small: 22.99,
      medium: 36.99,
      large: 49.99,
      xlarge: 62.99,
    },
    crusts: ["crust_traditional"],
    toppings: ALL_TOPPINGS,
  },
  {
    name: "Truffle Chicken",
    description:
      "Cream sauce, mozzarella, chicken, mushrooms, onion, Truffle Majo sauce",
    imageKey: "01a158aa6183747890008b8347fa2e86",
    isVegetarian: false,
    priceZlotyBySize: {
      small: 22.99,
      medium: 36.99,
      large: 49.99,
      xlarge: 62.99,
    },
    crusts: ["crust_traditional", "crust_thin"],
    toppings: ALL_TOPPINGS,
  },
  {
    name: "Pepperoni Classic",
    description: "Tomato sauce, extra portion of mozzarella, pepperoni.",
    imageKey: "11ee873acf835df68769647f2eca2f2a",
    isVegetarian: false,
    priceZlotyBySize: {
      small: 22.99,
      medium: 36.99,
      large: 49.99,
      xlarge: 62.99,
    },
    crusts: ["crust_traditional", "crust_thin"],
    toppings: ALL_TOPPINGS,
  },
];
