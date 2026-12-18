"use client";

import { formatItemCount } from "@/shared/lib/formatItemCount";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

type CheckoutSummaryProps = {
  totalQuantity: number;
  totalPrice: number;

  canSubmit: boolean;
  submitHint: string | undefined;
  submitError: string | undefined;
};

export function CheckoutSummary({
  totalQuantity,
  totalPrice,

  canSubmit,
  submitHint,
  submitError,
}: CheckoutSummaryProps) {
  return (
    <aside className="flex flex-col gap-4">
      <Heading as="h2" size={3} weight="bold">
        Итого
      </Heading>

      <Separator />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <Text>Товары · {formatItemCount(totalQuantity)}</Text>
          <Text weight="semibold" className="tabular-nums">
            {formatPrice(totalPrice)}
          </Text>
        </div>
        <div className="flex items-center justify-between gap-4">
          <Text>Доставка</Text>
          <Text weight="semibold">Бесплатно</Text>
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4 pb-4">
          <Text size="lg" weight="semibold">
            К оплате
          </Text>
          <Text size="lg" weight="bold" className="tabular-nums">
            {formatPrice(totalPrice)}
          </Text>
        </div>
        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-13 w-full px-6"
        >
          Перейти к оплате
        </Button>
        {submitHint && (
          <Text
            size="sm"
            weight="medium"
            className="text-center text-muted-foreground"
          >
            {submitHint}
          </Text>
        )}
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
