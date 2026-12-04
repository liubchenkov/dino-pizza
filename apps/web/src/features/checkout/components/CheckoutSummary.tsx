"use client";

import { CirclePlus } from "lucide-react";

import { formatItemCount } from "@/shared/lib/formatItemCount";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import type { PaymentMethod } from "../checkout.types";
import { CheckoutPaymentMethods } from "./CheckoutPaymentMethods";

type CheckoutSummaryProps = {
  totalQuantity: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  canSubmit: boolean;
  submitError: string | undefined;
};

export function CheckoutSummary({
  totalQuantity,
  totalPrice,
  paymentMethod,
  onPaymentMethodChange,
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
