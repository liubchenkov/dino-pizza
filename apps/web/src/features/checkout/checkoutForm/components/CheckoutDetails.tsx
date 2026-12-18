import type { ReactNode } from "react";

import { Field, FieldTitle } from "@/shared/ui/field";

type CheckoutDetailsProps = {
  addressButton: ReactNode;
  orderDate: string | undefined;
};

export function CheckoutDetails({
  addressButton,
  orderDate,
}: CheckoutDetailsProps) {
  return (
    <div className="flex flex-col gap-3">
      <Field className="gap-1">
        <FieldTitle>Адрес доставки</FieldTitle>
        <div>{addressButton}</div>
      </Field>
    </div>
  );
}
