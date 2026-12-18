"use client";

import { use } from "react";

import {
  PaymentForm,
  PaymentMethods,
  PaymentStripeProvider,
  PaymentSuccess,
} from "@/features/payments";

type CheckoutPaymentProps = {
  params: Promise<{ orderId: string }>;
};

export function CheckoutPayment({ params }: CheckoutPaymentProps) {
  const { orderId } = use(params);

  return (
    <PaymentForm
      orderId={orderId}
      paymentSuccess={<PaymentSuccess orderId={orderId} />}
      renderPaymentMethods={({ clientSecret, amount }) => (
        <PaymentStripeProvider clientSecret={clientSecret}>
          <PaymentMethods
            orderId={orderId}
            clientSecret={clientSecret}
            amount={amount}
          />
        </PaymentStripeProvider>
      )}
    />
  );
}
