"use client";

import { useMutation } from "@tanstack/react-query";

import { authApi } from "../auth.api";
import { LOGIN_PATH } from "../auth.constants";

export function useLogout() {
  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    // Даже если запрос упал (например, сессия уже истекла — 401),
    // локально пользователь всё равно выходит.
    // Полная перезагрузка, а не router.replace: Next не размонтирует
    // страницы, а прячет их (Activity) вместе с состоянием, и в React Query
    // лежат данные пользователя. Перезагрузка гарантированно стирает всё.
    onSettled: () => window.location.replace(LOGIN_PATH),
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
