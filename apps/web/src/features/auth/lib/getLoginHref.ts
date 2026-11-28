import type { Route } from "next";

import { ROUTES } from "@/shared/config/routes.config";

import { REDIRECT_PARAM } from "../auth.constants";

export function getLoginHref(redirectTo: string): Route {
  const params = new URLSearchParams({ [REDIRECT_PARAM]: redirectTo });

  return `${ROUTES.login}?${params}` as Route;
}
