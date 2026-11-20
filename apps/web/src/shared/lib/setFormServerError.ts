import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

import { getHttpStatus } from "@/shared/api/getHttpStatus";

type FormServerErrorRule<T extends FieldValues> = {
  message: string;
  field?: Path<T>;
};

interface FormServerErrorMap<T extends FieldValues> {
  [status: number]: FormServerErrorRule<T>;
  fallback: string;
}

export function setFormServerError<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: unknown,
  map: FormServerErrorMap<T>,
) {
  const status = getHttpStatus(error);
  const rule = status !== undefined ? map[status] : undefined;

  if (rule?.field) {
    form.setError(rule.field, { message: rule.message }, { shouldFocus: true });
    return;
  }

  form.setError("root.server", { message: rule?.message ?? map.fallback });
}
