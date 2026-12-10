"use client";

import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { usePaymentForm } from "../hooks/usePaymentForm";
import { PaymentConfirmForm } from "./PaymentConfirmForm";
import { PaymentOrderDetails } from "./PaymentOrderDetails";
import { PaymentStripeProvider } from "./PaymentStripeProvider";
import { PaymentSuccess } from "./PaymentSuccess";

type PaymentFormProps = {
  orderId: string;
};

export function PaymentForm({ orderId }: PaymentFormProps) {
  const { state } = usePaymentForm({ orderId });

  if (state.isLoading) {
    return <Text className="text-muted-foreground">Загрузка…</Text>;
  }

  if (state.isPaid) {
    return <PaymentSuccess orderId={orderId} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-[418px] flex-col gap-6">
      <Heading as="h1" size={3} weight="bold">
        Оплата покупки
      </Heading>

      {state.isLoadFailed && (
        <Text role="alert" className="text-destructive">
          {state.isNotFound
            ? "Заказ не найден"
            : "Не удалось загрузить заказ, попробуйте позже"}
        </Text>
      )}

      {state.orderPayment && (
        <>
          <PaymentOrderDetails
            orderId={orderId}
            amount={state.orderPayment.amount}
          />

          <PaymentStripeProvider clientSecret={state.orderPayment.clientSecret}>
            <PaymentConfirmForm
              orderId={orderId}
              clientSecret={state.orderPayment.clientSecret}
              amount={state.orderPayment.amount}
            />
          </PaymentStripeProvider>
        </>
      )}
    </div>
  );
}
