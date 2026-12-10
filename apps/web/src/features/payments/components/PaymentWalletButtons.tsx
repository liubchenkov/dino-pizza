"use client";

import { ExpressCheckoutElement } from "@stripe/react-stripe-js";
import type {
  StripeExpressCheckoutElementConfirmEvent,
  StripeExpressCheckoutElementOptions,
  StripeExpressCheckoutElementReadyEvent,
} from "@stripe/stripe-js";

import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

const expressCheckoutOptions: StripeExpressCheckoutElementOptions = {
  buttonHeight: 52,
  paymentMethods: { link: "never" },
};

type PaymentWalletButtonsProps = {
  isAvailable: boolean;
  error: string | undefined;
  onReady: (event: StripeExpressCheckoutElementReadyEvent) => void;
  onConfirm: (event: StripeExpressCheckoutElementConfirmEvent) => void;
};

export function PaymentWalletButtons({
  isAvailable,
  error,
  onReady,
  onConfirm,
}: PaymentWalletButtonsProps) {
  return (
    <div className="flex flex-col gap-4">
      <ExpressCheckoutElement
        options={expressCheckoutOptions}
        onReady={onReady}
        onConfirm={onConfirm}
      />

      {error && (
        <Text role="alert" size="sm" className="text-destructive">
          {error}
        </Text>
      )}

      {isAvailable && (
        <div className="flex items-center gap-4">
          <Separator className="flex-1" />
          <Text as="span" size="sm" className="text-muted-foreground uppercase">
            или
          </Text>
          <Separator className="flex-1" />
        </div>
      )}
    </div>
  );
}
