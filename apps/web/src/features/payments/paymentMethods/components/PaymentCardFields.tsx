"use client";

import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
} from "@stripe/react-stripe-js";
import { useTheme } from "next-themes";

import { Text } from "@/shared/ui/text";

import {
  DARK_CARD_ELEMENT_STYLE,
  LIGHT_CARD_ELEMENT_STYLE,
} from "../constants/cardElementStyles";
import type { CardFieldChangeEvent } from "../paymentMethods.types";
import { PaymentCardField } from "./PaymentCardField";

const cardElementClassName =
  "h-11 rounded-xl bg-secondary px-3 py-3 [&.StripeElement--focus]:ring-2 [&.StripeElement--focus]:ring-primary [&.StripeElement--invalid]:ring-2 [&.StripeElement--invalid]:ring-destructive";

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
  const { resolvedTheme } = useTheme();
  const cardElementStyle =
    resolvedTheme === "dark"
      ? DARK_CARD_ELEMENT_STYLE
      : LIGHT_CARD_ELEMENT_STYLE;

  return (
    <div className="flex flex-col gap-4">
      <PaymentCardField label="Номер карты">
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

      <div className="grid grid-cols-2 gap-4">
        <PaymentCardField label="Срок действия">
          <CardExpiryElement
            className={cardElementClassName}
            options={{
              style: cardElementStyle,
              placeholder: "ММ/ГГ",
              disabled,
            }}
            onChange={onFieldChange}
          />
        </PaymentCardField>
        <PaymentCardField label="CVV">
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
