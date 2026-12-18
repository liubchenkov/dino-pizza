"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { SavedCardResponse } from "@khrumko-pizza/types";
import { Check, CreditCard } from "lucide-react";

import { Text } from "@/shared/ui/text";

import { formatCardExpiry } from "../helpers/formatCardExpiry";

type PaymentSavedCardsProps = {
  cards: SavedCardResponse[];
  value: string;
  disabled: boolean;
  onValueChange: (value: string) => void;
};

export function PaymentSavedCards({
  cards,
  value,
  disabled,
  onValueChange,
}: PaymentSavedCardsProps) {
  return (
    <RadioGroup<string>
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      aria-label="Сохранённые карты"
      className="flex flex-col gap-2"
    >
      {cards.map((card) => (
        <Radio.Root
          key={card.id}
          value={card.id}
          className="group flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-transparent bg-secondary px-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50"
        >
          <CreditCard className="size-5 shrink-0" />
          <Text as="span" weight="medium" className="flex-1 capitalize">
            {card.brand} •••• {card.last4}
          </Text>
          <Text as="span" size="sm" className="text-muted-foreground">
            {formatCardExpiry(card.expMonth, card.expYear)}
          </Text>
          <Radio.Indicator className="flex">
            <Check className="size-4" />
          </Radio.Indicator>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
