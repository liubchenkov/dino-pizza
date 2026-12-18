"use client";

import { RadioGroup } from "@base-ui/react/radio-group";
import { CreditCard, Wallet } from "lucide-react";

import type { CardSource } from "../paymentMethods.types";
import { PaymentCardSourceOption } from "./PaymentCardSourceOption";

type PaymentCardSourcePickerProps = {
  value: CardSource;
  hasSavedCards: boolean;
  disabled: boolean;
  onValueChange: (value: CardSource) => void;
};

export function PaymentCardSourcePicker({
  value,
  hasSavedCards,
  disabled,
  onValueChange,
}: PaymentCardSourcePickerProps) {
  return (
    <RadioGroup<CardSource>
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      aria-label="Карта для оплаты"
      className="grid grid-cols-2 gap-3"
    >
      <PaymentCardSourceOption
        value="saved"
        label="Сохранённая"
        icon={<Wallet className="size-5" />}
        disabled={!hasSavedCards}
      />
      <PaymentCardSourceOption
        value="new"
        label="Новая карта"
        icon={<CreditCard className="size-5" />}
      />
    </RadioGroup>
  );
}
