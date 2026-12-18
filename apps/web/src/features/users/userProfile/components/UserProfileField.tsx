import type { ComponentProps } from "react";
import type {
  FieldError as FormFieldError,
  UseFormRegisterReturn,
} from "react-hook-form";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

type UserProfileFieldProps = {
  id: string;
  label: string;
  type?: ComponentProps<"input">["type"];
  autoComplete: string;
  error: FormFieldError | undefined;
  registration: UseFormRegisterReturn;
};

export function UserProfileField({
  id,
  label,
  type,
  autoComplete,
  error,
  registration,
}: UserProfileFieldProps) {
  return (
    <Field className="gap-1" data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        {...registration}
      />
      <FieldError errors={[error]} />
    </Field>
  );
}
