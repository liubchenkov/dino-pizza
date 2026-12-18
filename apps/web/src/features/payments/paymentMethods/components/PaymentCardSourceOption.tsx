"use client";

import { Radio } from "@base-ui/react/radio";
import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

import type { CardSource } from "../paymentMethods.types";

type PaymentCardSourceOptionProps = {
  value: CardSource;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
};

export function PaymentCardSourceOption({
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
