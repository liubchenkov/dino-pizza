"use client";

import type { OrderPaymentResponse } from "@khrumko-pizza/types";
import type { ReactNode } from "react";

import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { PaymentFormSkeleton } from "./components/PaymentFormSkeleton";
import { PaymentOrderDetails } from "./components/PaymentOrderDetails";
import { usePaymentForm } from "./usePaymentForm";

type PaymentFormProps = {
  orderId: string;
  paymentSuccess: ReactNode;
  renderPaymentMethods: (orderPayment: OrderPaymentResponse) => ReactNode;
};

export function PaymentForm({
  orderId,
  paymentSuccess,
  renderPaymentMethods,
}: PaymentFormProps) {
  const { state } = usePaymentForm({ orderId });

  if (state.isLoading) {
    return <PaymentFormSkeleton />;
  }

  if (state.isPaid) {
    return paymentSuccess;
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

          {renderPaymentMethods(state.orderPayment)}
        </>
      )}
    </div>
  );
}
