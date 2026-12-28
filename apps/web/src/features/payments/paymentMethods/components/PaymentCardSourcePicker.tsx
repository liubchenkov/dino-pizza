"use client";

import { RadioGroup } from "@base-ui/react/radio-group";
import type { SavedCardResponse } from "@dino-pizza/types";
import { PlusIcon } from "@phosphor-icons/react/ssr";

import { Text } from "@/shared/ui/text";

import { PaymentCardSourceOption } from "./PaymentCardSourceOption";
import { PaymentSavedCards } from "./PaymentSavedCards";

type PaymentCardSourcePickerProps = {
  cards: SavedCardResponse[];
  value: string;
  disabled: boolean;
  onValueChange: (value: string) => void;
};

export function PaymentCardSourcePicker({
  cards,
  value,
  disabled,
  onValueChange,
}: PaymentCardSourcePickerProps) {
  return (
    <RadioGroup<string>
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      aria-label="Карта для оплаты"
      className="flex flex-col gap-3"
    >
      <PaymentSavedCards cards={cards} />
      <PaymentCardSourceOption value="new">
        <PlusIcon weight="bold" aria-hidden className="size-6 shrink-0" />
        <Text as="span" weight="semibold" className="flex-1">
          Новая карта
        </Text>
      </PaymentCardSourceOption>
    </RadioGroup>
  );
}
