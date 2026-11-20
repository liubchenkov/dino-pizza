import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
const MAX_LENGTH = 128;

const maxLengthMessage = `Не больше ${MAX_LENGTH} символов`;

export const emailField = z
  .string()
  .trim()
  .min(1, "Введите email")
  .pipe(z.email("Некорректный email"));

export const firstnameField = z
  .string()
  .trim()
  .min(1, "Введите имя")
  .max(MAX_LENGTH, maxLengthMessage);

export const passwordField = z.string().max(MAX_LENGTH, maxLengthMessage);
