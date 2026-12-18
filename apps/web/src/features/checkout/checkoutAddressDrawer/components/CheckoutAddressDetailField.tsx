import type {
  FieldError as FormFieldError,
  UseFormRegisterReturn,
} from "react-hook-form";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

type CheckoutAddressDetailFieldProps = {
  id: string;
  label: string;
  error: FormFieldError | undefined;
  registration: UseFormRegisterReturn;
};

export function CheckoutAddressDetailField({
  id,
  label,
  error,
  registration,
}: CheckoutAddressDetailFieldProps) {
  return (
    <Field className="gap-1" data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        {...registration}
      />
      <FieldError errors={[error]} />
    </Field>
  );
}
