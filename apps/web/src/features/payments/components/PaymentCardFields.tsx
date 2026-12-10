"use client";

import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
} from "@stripe/react-stripe-js";
import type { StripeElementStyle } from "@stripe/stripe-js";
import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

import type { CardFieldChangeEvent } from "../hooks/usePaymentConfirmForm";

const cardElementStyle: StripeElementStyle = {
  base: {
    color: "#0b0b0b",
    fontFamily: "Nunito, ui-sans-serif, system-ui, sans-serif",
    fontSize: "16px",
    lineHeight: "20px",
    "::placeholder": { color: "#a3a3a3" },
  },
  invalid: { color: "#e7000b" },
};

const cardElementClassName =
  "h-11 rounded-full border border-input bg-background px-4 py-3 shadow-xs transition-colors [&.StripeElement--focus]:border-ring [&.StripeElement--focus]:ring-3 [&.StripeElement--focus]:ring-ring/50 [&.StripeElement--invalid]:border-destructive";

type PaymentCardFieldsProps = {
  disabled: boolean;
  error: string | undefined;
  onFieldChange: (event: CardFieldChangeEvent) => void;
};

export function PaymentCardFields({
  disabled,
  error,
  onFieldChange,
}: PaymentCardFieldsProps) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-secondary p-6">
      <PaymentCardField label="Номер карты*">
        <CardNumberElement
          className={cardElementClassName}
          options={{
            style: cardElementStyle,
            placeholder: "0000 0000 0000 0000",
            disabled,
            disableLink: true,
          }}
          onChange={onFieldChange}
        />
      </PaymentCardField>

      <div className="grid grid-cols-2 gap-6">
        <PaymentCardField label="Срок*">
          <CardExpiryElement
            className={cardElementClassName}
            options={{
              style: cardElementStyle,
              placeholder: "00/00",
              disabled,
            }}
            onChange={onFieldChange}
          />
        </PaymentCardField>
        <PaymentCardField label="CVV*">
          <CardCvcElement
            className={cardElementClassName}
            options={{ style: cardElementStyle, placeholder: "000", disabled }}
            onChange={onFieldChange}
          />
        </PaymentCardField>
      </div>

      {error && (
        <Text role="alert" size="sm" className="text-destructive">
          {error}
        </Text>
      )}
    </div>
  );
}

type PaymentCardFieldProps = {
  label: string;
  children: ReactNode;
};

function PaymentCardField({ label, children }: PaymentCardFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <Text as="span" size="sm" weight="medium">
        {label}
      </Text>
      {children}
    </div>
  );
}
