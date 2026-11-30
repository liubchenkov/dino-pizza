"use client";

import { Checkbox } from "@base-ui/react/checkbox";
import { CirclePlus } from "lucide-react";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import type { PaymentMethod } from "../checkout.types";
import { formatItemCount } from "../lib/formatItemCount";
import { CheckoutPaymentMethods } from "./CheckoutPaymentMethods";

type CheckoutSummaryProps = {
  totalQuantity: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  payWithoutBinding: boolean;
  onPayWithoutBindingChange: (value: boolean) => void;
  canSubmit: boolean;
  submitError: string | undefined;
};

export function CheckoutSummary({
  totalQuantity,
  totalPrice,
  paymentMethod,
  onPaymentMethodChange,
  payWithoutBinding,
  onPayWithoutBindingChange,
  canSubmit,
  submitError,
}: CheckoutSummaryProps) {
  return (
    <aside className="flex flex-col gap-4 rounded-3xl bg-secondary p-6">
      <div className="flex flex-col font-medium">
        <Text weight="medium" className="text-muted-foreground">
          {formatItemCount(totalQuantity)}
        </Text>
        <Text weight="medium" className="text-2xl leading-8 tabular-nums">
          {formatPrice(totalPrice)}
        </Text>
      </div>

      <section className="flex flex-col gap-4">
        <Text as="h2" size="lg">
          Способ оплаты
        </Text>
        <CheckoutPaymentMethods
          value={paymentMethod}
          onValueChange={onPaymentMethodChange}
        />
      </section>

      <section className="flex flex-col gap-4">
        <Text as="h2" size="lg">
          Карта для оплаты
        </Text>
        <button
          type="button"
          disabled
          className="flex h-17.75 w-32.5 flex-col items-center gap-0 rounded-xl bg-background p-2 text-sm font-medium disabled:cursor-not-allowed"
        >
          <span className="flex size-8 items-center justify-center">
            <CirclePlus className="size-5" />
          </span>
          Новая карта
        </button>
      </section>

      <label className="flex cursor-pointer items-center gap-2">
        <Checkbox.Root
          checked={payWithoutBinding}
          onCheckedChange={onPayWithoutBindingChange}
          className="flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border bg-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-foreground"
        >
          <Checkbox.Indicator className="size-2 rounded-full bg-foreground" />
        </Checkbox.Root>
        <Text as="span" weight="medium">
          Оплатить без привязки
        </Text>
      </label>

      <div className="flex flex-col gap-2">
        <Text
          size="sm"
          weight="medium"
          className="text-center text-muted-foreground"
        >
          Доставим бесплатно
        </Text>
        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-13 w-full px-6"
        >
          Перейти к оплате
        </Button>
        {submitError && (
          <Text
            size="sm"
            weight="medium"
            className="text-center text-destructive"
          >
            {submitError}
          </Text>
        )}
      </div>
    </aside>
  );
}
