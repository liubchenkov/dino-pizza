import type { Route } from "next";

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  profile: "/profile",
  checkout: "/checkout",
} as const satisfies Record<string, Route>;
