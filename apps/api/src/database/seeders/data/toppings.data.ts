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
} satisfies Record<string, { priceZloty: number; imageKey: string }>;

export type ToppingCode = keyof typeof TOPPINGS;

export const ALL_TOPPINGS = Object.keys(TOPPINGS) as ToppingCode[];

export function toppingsExcept(
  ...excludedToppings: ToppingCode[]
): ToppingCode[] {
  return ALL_TOPPINGS.filter(
    (toppingCode) => !excludedToppings.includes(toppingCode),
  );
}
