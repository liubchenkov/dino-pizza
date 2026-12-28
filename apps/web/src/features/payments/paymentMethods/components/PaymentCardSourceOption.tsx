"use client";

import { Radio } from "@base-ui/react/radio";
import { CheckIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";

type PaymentCardSourceOptionProps = {
  value: string;
  children: ReactNode;
};

export function PaymentCardSourceOption({
  value,
  children,
}: PaymentCardSourceOptionProps) {
  return (
    <Radio.Root
      value={value}
      className="flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border border-border px-3 py-3 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-4 data-checked:border-primary data-checked:bg-primary/5 data-disabled:cursor-not-allowed data-disabled:opacity-50"
    >
      {children}
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-muted-foreground/50 has-data-checked:border-primary has-data-checked:bg-primary">
        <Radio.Indicator className="text-primary-foreground">
          <CheckIcon weight="bold" aria-hidden className="size-3.5" />
        </Radio.Indicator>
      </span>
    </Radio.Root>
  );
}
