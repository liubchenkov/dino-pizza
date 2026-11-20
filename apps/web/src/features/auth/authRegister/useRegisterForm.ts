"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";

import { setFormServerError } from "@/shared/lib/setFormServerError";

import { authApi } from "../auth.api";
import { HOME_PATH } from "../auth.constants";
import { AUTH_QUERIES } from "../auth.queries";
import { registerSchema, RegisterValues } from "./register.schema";

async function registerAndLogin(values: RegisterValues) {
  await authApi.register(values);
  return authApi.login({ email: values.email, password: values.password });
}

export const useRegisterForm = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstname: "", email: "", password: "" },
  });

  const registerMutation = useMutation({
    mutationFn: registerAndLogin,
    onSuccess: (user) => {
      // Новая сессия — новый кэш (см. useLoginForm).
      queryClient.removeQueries();
      queryClient.setQueryData(AUTH_QUERIES.me().queryKey, user);
      router.replace(HOME_PATH);
    },
    onError: (error) =>
      setFormServerError(registerForm, error, {
        409: { field: "email", message: "Этот email уже зарегистрирован" },
        fallback: "Не удалось зарегистрироваться. Попробуйте ещё раз",
      }),
  });

  // Сброс, когда Next прячет страницу (Activity) — см. useLoginForm.
  const { reset: resetMutation } = registerMutation;
  useLayoutEffect(
    () => () => {
      registerForm.reset();
      resetMutation();
    },
    [registerForm, resetMutation],
  );

  const onSubmit = registerForm.handleSubmit((values) =>
    registerMutation.mutate(values),
  );

  return {
    form: registerForm,
    state: {
      pending: registerMutation.isPending || registerMutation.isSuccess,
    },
    functions: {
      onSubmit,
    },
  };
};
