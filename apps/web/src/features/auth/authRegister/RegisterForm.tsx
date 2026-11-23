"use client";

import { ROUTES } from "@/shared/config/routes.config";
import { Button } from "@/shared/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

import { AuthCard } from "../components/AuthCard";
import { AuthLink } from "../components/AuthLink";
import { PASSWORD_MIN_LENGTH } from "../fields.schema";
import { useRegisterForm } from "./useRegisterForm";

export function RegisterForm() {
  const { form, state, functions } = useRegisterForm();
  const { errors } = form.formState;

  return (
    <AuthCard
      title="Регистрация"
      description="Создайте аккаунт Khrumko Pizza"
      footer={
        <>
          Уже есть аккаунт? <AuthLink href={ROUTES.login}>Войти</AuthLink>
        </>
      }
    >
      <form noValidate onSubmit={functions.onSubmit}>
        <FieldGroup>
          <Field data-invalid={!!errors.firstname || undefined}>
            <FieldLabel htmlFor="firstname">Имя</FieldLabel>
            <Input
              id="firstname"
              autoComplete="given-name"
              aria-invalid={!!errors.firstname || undefined}
              {...form.register("firstname")}
            />
            <FieldError errors={[errors.firstname]} />
          </Field>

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
              autoComplete="new-password"
              aria-invalid={!!errors.password || undefined}
              {...form.register("password")}
            />
            {errors.password ? (
              <FieldError errors={[errors.password]} />
            ) : (
              <FieldDescription>
                Минимум {PASSWORD_MIN_LENGTH} символов
              </FieldDescription>
            )}
          </Field>

          <FieldError errors={[errors.root?.server]} />

          <Button type="submit" size="lg" pending={state.pending}>
            Зарегистрироваться
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
