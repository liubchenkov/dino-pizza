import { queryOptions } from "@tanstack/react-query";

import { cartApi } from "./cart.api";

// No user id in the key: a new session clears the whole cache and logout
// reloads the page, so one user's cart never shows up for another.
export const CART_QUERIES = {
  all: () => ["cart"] as const,

  current: () =>
    queryOptions({
      queryKey: [...CART_QUERIES.all(), "current"] as const,
      queryFn: () => cartApi.getCart(),
    }),
};
