import { z } from "zod";

import { emailField, firstNameField } from "@/features/auth";

const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/;

export const userProfileSchema = z.object({
  firstName: firstNameField,
  email: emailField,
  phone: z
    .string()
    .trim()
    .refine(
      (phone) => phone === "" || PHONE_PATTERN.test(phone),
      "Некорректный номер телефона",
    ),
});

export type UserProfileValues = z.infer<typeof userProfileSchema>;
