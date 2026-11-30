"use client";

import { Elements } from "@stripe/react-stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";
import type { ReactNode } from "react";

import { stripePromise } from "../lib/stripePromise";

const elementsOptions: StripeElementsOptions = {
  locale: "ru",
  fonts: [
    {
      cssSrc: "https://fonts.googleapis.com/css2?family=Nunito:wght@400;500",
    },
  ],
};

type PaymentStripeProviderProps = {
  children: ReactNode;
};

export function PaymentStripeProvider({
  children,
}: PaymentStripeProviderProps) {
  return (
    <Elements stripe={stripePromise} options={elementsOptions}>
      {children}
    </Elements>
  );
}
