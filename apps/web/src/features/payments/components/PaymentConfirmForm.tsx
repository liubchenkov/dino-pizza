"use client";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import { usePaymentConfirmForm } from "../hooks/usePaymentConfirmForm";
import { PaymentCardFields } from "./PaymentCardFields";
import { PaymentCardSourcePicker } from "./PaymentCardSourcePicker";
import { PaymentSaveCardCheckbox } from "./PaymentSaveCardCheckbox";
import { PaymentSavedCards } from "./PaymentSavedCards";
import { PaymentWalletButtons } from "./PaymentWalletButtons";

type PaymentConfirmFormProps = {
  orderId: string;
  clientSecret: string;
  amount: number;
};

export function PaymentConfirmForm({
  orderId,
  clientSecret,
  amount,
}: PaymentConfirmFormProps) {
  const { state, functions } = usePaymentConfirmForm({
    orderId,
    clientSecret,
  });

  return (
    <>
      <PaymentWalletButtons
        isAvailable={state.isWalletAvailable}
        error={state.walletError}
        onReady={functions.onWalletReady}
        onConfirm={functions.onWalletConfirm}
      />

      <form noValidate onSubmit={functions.onSubmit} className="contents">
        <PaymentCardSourcePicker
          value={state.cardSource}
          hasSavedCards={state.hasSavedCards}
          disabled={state.isCardSourceLocked}
          onValueChange={functions.onCardSourceChange}
        />

        {state.isSavedCardsShown && state.savedCardId && (
          <PaymentSavedCards
            cards={state.savedCards}
            value={state.savedCardId}
            disabled={state.isSubmitting}
            onValueChange={functions.onSavedCardChange}
          />
        )}

        <div hidden={!state.isCardFieldsShown} className="flex flex-col gap-4">
          <PaymentCardFields
            disabled={state.isSubmitting}
            error={state.cardFieldError}
            onFieldChange={functions.onCardFieldChange}
          />
          <PaymentSaveCardCheckbox
            checked={state.isSaveCardChecked}
            disabled={state.isSubmitting}
            onCheckedChange={functions.onSaveCardChange}
          />
        </div>

        {state.confirmError && (
          <Text role="alert" size="sm" className="text-destructive">
            {state.confirmError}
          </Text>
        )}

        <Button
          type="submit"
          disabled={!state.canSubmit}
          pending={state.isCardSubmitting}
          className="h-13 w-full px-6"
        >
          Оплатить {formatPrice(amount)}
        </Button>

        <Text size="sm" className="text-muted-foreground">
          Оплата не является реальной, списание денежных средств не
          производится.
        </Text>
      </form>
    </>
  );
}
