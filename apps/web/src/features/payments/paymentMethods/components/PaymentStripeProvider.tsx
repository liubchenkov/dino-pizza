"use client";

import { Elements } from "@stripe/react-stripe-js";
import type { StripeElementsOptionsClientSecret } from "@stripe/stripe-js";
import type { ReactNode } from "react";

import { stripePromise } from "../../helpers/stripePromise";

const elementsOptions: StripeElementsOptionsClientSecret = {
  locale: "ru",
  appearance: {
    variables: {
      buttonExpressCheckoutBorderRadius: "9999px",
    },
  },
  fonts: [
    {
      cssSrc: "https://fonts.googleapis.com/css2?family=Nunito:wght@400;500",
    },
  ],
};

type PaymentStripeProviderProps = {
  clientSecret: string;
  children: ReactNode;
};

export function PaymentStripeProvider({
  clientSecret,
  children,
}: PaymentStripeProviderProps) {
  return (
    <Elements
      stripe={stripePromise}
      options={{ ...elementsOptions, clientSecret }}
    >
      {children}
    </Elements>
  );
}
