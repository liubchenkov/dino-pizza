import { ChevronDown } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { Field, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Text } from "@/shared/ui/text";

type CheckoutDetailsProps = {
  orderDate: string | undefined;
  phoneField: UseFormRegisterReturn<"phone">;
};

export function CheckoutDetails({
  orderDate,
  phoneField,
}: CheckoutDetailsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex w-full max-w-82 flex-col">
        <Text weight="medium" className="text-muted-foreground">
          Адрес доставки
        </Text>
        {/* There is no addresses API yet: the picker is shown but inert. */}
        <button
          type="button"
          disabled
          className="flex w-full items-center gap-3 text-left font-medium disabled:cursor-not-allowed"
        >
          <span className="flex-1">Укажите адрес доставки</span>
          <ChevronDown className="size-6 text-primary" />
        </button>
      </div>

      <CheckoutDetail label="Доставка" value="Бесплатно" />
      <CheckoutDetail label="Дата заказа" value={orderDate} />

      <Field className="w-full max-w-82 gap-1">
        <FieldLabel htmlFor="checkout-phone">Телефон</FieldLabel>
        <Input
          id="checkout-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+48"
          className="h-10 rounded-full bg-background px-4 text-xl shadow-xs md:text-xl"
          {...phoneField}
        />
      </Field>
    </div>
  );
}

type CheckoutDetailProps = {
  label: string;
  value: string | undefined;
};

function CheckoutDetail({ label, value }: CheckoutDetailProps) {
  return (
    <div className="flex flex-col font-medium">
      <Text weight="medium" className="text-muted-foreground">
        {label}
      </Text>
      <Text weight="medium">{value}</Text>
    </div>
  );
}
