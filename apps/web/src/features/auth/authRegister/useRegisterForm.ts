"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";

import { ROUTES } from "@/shared/config/routes.config";
import { setFormServerError } from "@/shared/lib/setFormServerError";

import { authApi } from "../api/auth.api";
import { useStartSession } from "../hooks/useStartSession";
import { registerSchema, RegisterValues } from "./register.schema";

async function registerAndLogin(values: RegisterValues) {
  await authApi.register(values);
  return authApi.login({ email: values.email, password: values.password });
}

export const useRegisterForm = () => {
  const router = useRouter();
  const startSession = useStartSession();

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstname: "", email: "", password: "" },
  });

  const registerMutation = useMutation({
    mutationFn: registerAndLogin,
    onSuccess: (user) => {
      startSession(user);
      router.replace(ROUTES.home);
    },
    onError: (error) =>
      setFormServerError(registerForm, error, {
        409: { field: "email", message: "Этот email уже зарегистрирован" },
        fallback: "Не удалось зарегистрироваться. Попробуйте ещё раз",
      }),
  });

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
