"use client";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import type { UsePaymentMethodsResult } from "../usePaymentMethods";
import { PaymentCardFields } from "./PaymentCardFields";
import { PaymentCardSourcePicker } from "./PaymentCardSourcePicker";
import { PaymentSaveCardCheckbox } from "./PaymentSaveCardCheckbox";

interface PaymentCardFormProps extends UsePaymentMethodsResult {
  amount: number;
}

export function PaymentCardForm({
  amount,
  state,
  functions,
}: PaymentCardFormProps) {
  return (
    <form
      noValidate
      onSubmit={functions.onSubmit}
      className="flex flex-col gap-5"
    >
      {state.isLoadingCards && (
        <div
          aria-busy="true"
          aria-label="Загружаем карты"
          className="h-16 animate-pulse rounded-2xl bg-secondary"
        />
      )}
      {state.savedCards.length > 0 && (
        <PaymentCardSourcePicker
          cards={state.savedCards}
          value={state.cardValue}
          disabled={state.isSubmitting}
          onValueChange={functions.onCardChange}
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

      <div className="flex flex-col gap-2.5">
        <Button
          type="submit"
          disabled={!state.canSubmit}
          pending={state.isCardSubmitting}
          className="h-13 w-full px-6 text-base font-semibold tabular-nums"
        >
          Оплатить {formatPrice(amount)}
        </Button>
        {process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith(
          "pk_test_",
        ) && (
          <Text
            size="sm"
            className="text-center text-balance text-muted-foreground"
          >
            Тестовая оплата. Деньги не спишутся.
          </Text>
        )}
      </div>
    </form>
  );
}
