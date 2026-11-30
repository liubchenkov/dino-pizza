"use client";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { usePaymentForm } from "../hooks/usePaymentForm";
import { PaymentCardFields } from "./PaymentCardFields";
import { PaymentOrderDetails } from "./PaymentOrderDetails";
import { PaymentStripeProvider } from "./PaymentStripeProvider";
import { PaymentSuccess } from "./PaymentSuccess";

type PaymentFormProps = {
  orderId: string;
};

export function PaymentForm({ orderId }: PaymentFormProps) {
  return (
    <div className="mx-auto w-full max-w-[418px]">
      <PaymentStripeProvider>
        <PaymentFormContent orderId={orderId} />
      </PaymentStripeProvider>
    </div>
  );
}

function PaymentFormContent({ orderId }: PaymentFormProps) {
  const { state, functions } = usePaymentForm({ orderId });

  if (state.isPaid) {
    return (
      <PaymentSuccess orderId={orderId} amount={state.orderPayment?.amount} />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Heading as="h1" size={3} weight="bold">
        Оплата покупки
      </Heading>

      {state.isLoading && (
        <Text className="text-muted-foreground">Загрузка…</Text>
      )}

      {state.isLoadFailed && (
        <Text role="alert" className="text-destructive">
          {state.isNotFound
            ? "Заказ не найден"
            : "Не удалось загрузить заказ, попробуйте позже"}
        </Text>
      )}

      {state.orderPayment && (
        <form noValidate onSubmit={functions.onSubmit} className="contents">
          <PaymentOrderDetails
            orderId={orderId}
            amount={state.orderPayment.amount}
          />

          <PaymentCardFields
            disabled={state.isSubmitting}
            error={state.cardError}
            onFieldChange={functions.onCardFieldChange}
          />

          <Button
            type="submit"
            disabled={!state.canSubmit}
            pending={state.isSubmitting}
            className="h-13 w-full px-6"
          >
            Оплатить {formatPrice(state.orderPayment.amount)}
          </Button>

          <Text size="sm" className="text-muted-foreground">
            Оплата не является реальной, списание денежных средств не
            производится.
          </Text>
        </form>
      )}
    </div>
  );
}
