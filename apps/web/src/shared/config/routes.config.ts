import type { Route } from "next";

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  profile: "/profile",
} as const satisfies Record<string, Route>;
