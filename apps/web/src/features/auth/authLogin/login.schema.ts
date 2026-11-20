import { z } from "zod";

import { emailField, passwordField } from "../fields.schema";

export const loginSchema = z.object({
  email: emailField,
  password: passwordField.min(1, "Введите пароль"),
});

export type LoginValues = z.infer<typeof loginSchema>;
