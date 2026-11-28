"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

import jbPayMascot from "../assets/jb-pay-mascot.svg";
import type { PaymentMethod } from "../checkout.types";
import { CheckoutJbLogo } from "./CheckoutJbLogo";

type CheckoutPaymentMethodsProps = {
  value: PaymentMethod;
  onValueChange: (value: PaymentMethod) => void;
};

export function CheckoutPaymentMethods({
  value,
  onValueChange,
}: CheckoutPaymentMethodsProps) {
  return (
    <RadioGroup<PaymentMethod>
      value={value}
      onValueChange={onValueChange}
      aria-label="Способ оплаты"
      className="flex gap-3"
    >
      <CheckoutPaymentMethod value="card" label="Картой" />
      <CheckoutPaymentMethod
        value="jbPay"
        label="JB Pay"
        decoration={
          <div className="pointer-events-none absolute top-4.5 left-[calc(50%+27.71px)] flex h-[98.93px] w-[75.42px] -translate-x-1/2 items-center justify-center">
            <Image
              src={jbPayMascot}
              alt=""
              className="h-[87.563px] w-[52.733px] max-w-none rotate-[-16.49deg]"
            />
          </div>
        }
      />
    </RadioGroup>
  );
}

type CheckoutPaymentMethodProps = {
  value: PaymentMethod;
  label: string;
  decoration?: ReactNode;
};

function CheckoutPaymentMethod({
  value,
  label,
  decoration,
}: CheckoutPaymentMethodProps) {
  return (
    <label className="relative flex h-20 flex-1 cursor-pointer items-start gap-2 overflow-hidden rounded-2xl bg-background p-4">
      {decoration}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <CheckoutJbLogo />
        <Text weight="medium">{label}</Text>
      </div>
      <Radio.Root
        value={value}
        className="relative flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border bg-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-foreground data-checked:bg-foreground"
      >
        <Radio.Indicator className="flex text-background">
          <Check className="size-4" />
        </Radio.Indicator>
      </Radio.Root>
    </label>
  );
}
