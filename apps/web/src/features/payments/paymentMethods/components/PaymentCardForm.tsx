"use client";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import type { UsePaymentMethodsResult } from "../usePaymentMethods";
import { PaymentCardFields } from "./PaymentCardFields";
import { PaymentCardSourcePicker } from "./PaymentCardSourcePicker";
import { PaymentSaveCardCheckbox } from "./PaymentSaveCardCheckbox";
import { PaymentSavedCards } from "./PaymentSavedCards";

interface PaymentCardFormProps extends UsePaymentMethodsResult {
  amount: number;
}

export function PaymentCardForm({
  amount,
  state,
  functions,
}: PaymentCardFormProps) {
  return (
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
        Оплата не является реальной, списание денежных средств не производится.
      </Text>
    </form>
  );
}
