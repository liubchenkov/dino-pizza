"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";

import { setFormServerError } from "@/shared/lib/setFormServerError";

import { authApi } from "../auth.api";
import { REDIRECT_PARAM } from "../auth.constants";
import { AUTH_QUERIES } from "../auth.queries";
import { getSafeRedirect } from "../lib/getSafeRedirect";
import { loginSchema, type LoginValues } from "./login.schema";

export const useLoginForm = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get(REDIRECT_PARAM));

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: (values: LoginValues) => authApi.login(values),
    onSuccess: (user) => {
      queryClient.removeQueries();
      queryClient.setQueryData(AUTH_QUERIES.me().queryKey, user);
      router.replace(redirectTo);
    },
    onError: (error) =>
      setFormServerError(loginForm, error, {
        401: { message: "Неверный email или пароль" },
        fallback: "Не удалось войти. Попробуйте ещё раз",
      }),
  });

  const { reset: resetMutation } = loginMutation;
  useLayoutEffect(
    () => () => {
      loginForm.reset();
      resetMutation();
    },
    [loginForm, resetMutation],
  );

  const onSubmit = loginForm.handleSubmit((values) =>
    loginMutation.mutate(values),
  );

  return {
    form: loginForm,
    state: {
      pending: loginMutation.isPending || loginMutation.isSuccess,
    },
    functions: {
      onSubmit,
    },
  };
};
