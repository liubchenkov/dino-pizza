"use client";

import { Heading } from "@/shared/ui/heading";

import { PaymentCardForm } from "./components/PaymentCardForm";
import { PaymentWalletButtons } from "./components/PaymentWalletButtons";
import {
  type UsePaymentMethodsParams,
  usePaymentMethods,
} from "./usePaymentMethods";

interface PaymentMethodsProps extends UsePaymentMethodsParams {
  amount: number;
}

export function PaymentMethods({ amount, ...params }: PaymentMethodsProps) {
  const { state, functions } = usePaymentMethods(params);

  return (
    <>
      <Heading as="h2" size={4} weight="bold" className="mb-4">
        Способ оплаты
      </Heading>
      <PaymentWalletButtons state={state} functions={functions} />
      <PaymentCardForm amount={amount} state={state} functions={functions} />
    </>
  );
}
