"use client";

import { ExpressCheckoutElement } from "@stripe/react-stripe-js";
import type { StripeExpressCheckoutElementOptions } from "@stripe/stripe-js";

import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

import type { UsePaymentMethodsResult } from "../usePaymentMethods";

const expressCheckoutOptions: StripeExpressCheckoutElementOptions = {
  buttonHeight: 52,
  paymentMethods: { link: "never" },
};

type PaymentWalletButtonsProps = UsePaymentMethodsResult;

export function PaymentWalletButtons({
  state,
  functions,
}: PaymentWalletButtonsProps) {
  return (
    <div className="flex flex-col gap-4">
      <ExpressCheckoutElement
        options={expressCheckoutOptions}
        onReady={functions.onWalletReady}
        onConfirm={functions.onWalletConfirm}
      />

      {state.walletError && (
        <Text role="alert" size="sm" className="text-destructive">
          {state.walletError}
        </Text>
      )}

      {state.isWalletAvailable && (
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
