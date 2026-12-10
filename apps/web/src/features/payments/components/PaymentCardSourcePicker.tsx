"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { CreditCard, Wallet } from "lucide-react";
import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

import type { CardSource } from "../payments.types";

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

type PaymentCardSourceOptionProps = {
  value: CardSource;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
};

function PaymentCardSourceOption({
  value,
  label,
  icon,
  disabled,
}: PaymentCardSourceOptionProps) {
  return (
    <Radio.Root
      value={value}
      disabled={disabled}
      className="flex h-20 cursor-pointer flex-col items-start justify-between rounded-2xl border-2 border-transparent bg-secondary p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50"
    >
      {icon}
      <Text as="span" weight="medium">
        {label}
      </Text>
    </Radio.Root>
  );
}
