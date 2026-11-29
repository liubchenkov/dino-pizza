import { queryOptions } from "@tanstack/react-query";

import { cartApi } from "./cart.api";

export const CART_QUERIES = {
  all: () => ["cart"] as const,

  current: () =>
    queryOptions({
      queryKey: [...CART_QUERIES.all(), "current"] as const,
      queryFn: () => cartApi.getCart(),
    }),
};
