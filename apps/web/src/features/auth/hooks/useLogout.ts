"use client";

import { useMutation } from "@tanstack/react-query";

import { ROUTES } from "@/shared/config/routes.config";

import { authApi } from "../api/auth.api";

export function useLogout() {
  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => window.location.replace(ROUTES.login),
  });

  return {
    state: {
      pending: logoutMutation.isPending || logoutMutation.isSuccess,
    },
    functions: {
      logout: () => logoutMutation.mutate(),
    },
  };
}
