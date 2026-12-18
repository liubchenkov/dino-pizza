"use client";

import { useQueryClient } from "@tanstack/react-query";

import { AUTH_QUERIES } from "../api/auth.queries";
import type { User } from "../auth.types";

export function useSetCurrentUser() {
  const queryClient = useQueryClient();

  return (user: User) =>
    queryClient.setQueryData(AUTH_QUERIES.me().queryKey, user);
}
