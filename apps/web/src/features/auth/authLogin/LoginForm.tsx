"use client";

import { ROUTES } from "@/shared/config/routes.config";
import { Button } from "@/shared/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

import { AuthCard } from "../components/AuthCard";
import { AuthLink } from "../components/AuthLink";
import { useLoginForm } from "./useLoginForm";

export function LoginForm() {
  const { form, state, functions } = useLoginForm();
  const { errors } = form.formState;

  return (
    <AuthCard
      title="Вход"
      description="Войдите в аккаунт Khrumko Pizza"
      footer={
        <>
          Нет аккаунта?{" "}
          <AuthLink href={ROUTES.register}>Зарегистрироваться</AuthLink>
        </>
      }
    >
      <form noValidate onSubmit={functions.onSubmit}>
        <FieldGroup>
          <Field data-invalid={!!errors.email || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!errors.email || undefined}
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field data-invalid={!!errors.password || undefined}>
            <FieldLabel htmlFor="password">Пароль</FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password || undefined}
              {...form.register("password")}
            />
            <FieldError errors={[errors.password]} />
          </Field>

          <FieldError errors={[errors.root?.server]} />

          <Button type="submit" size="lg" pending={state.pending}>
            Войти
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
