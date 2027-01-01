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
      <div className="relative">
        <Input
          id={id}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          {...registration}
          className="peer h-13 rounded-2xl px-4 pt-5 md:text-base"
        />
        <FieldLabel
          htmlFor={id}
          className="pointer-events-none absolute top-2 left-4 text-xs text-muted-foreground transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs motion-reduce:transition-none"
        >
          {label}
        </FieldLabel>
      </div>
      <FieldError errors={[error]} />
    </Field>
  );
}
