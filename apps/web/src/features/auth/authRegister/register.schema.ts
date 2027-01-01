import { z } from "zod";

import {
  firstNameField,
  emailField,
  PASSWORD_MIN_LENGTH,
  passwordField,
} from "../fields.schema";

export const registerSchema = z.object({
  firstName: firstNameField,
  email: emailField,
  password: passwordField.min(
    PASSWORD_MIN_LENGTH,
    `Минимум ${PASSWORD_MIN_LENGTH} символов`,
  ),
});

export type RegisterValues = z.infer<typeof registerSchema>;
