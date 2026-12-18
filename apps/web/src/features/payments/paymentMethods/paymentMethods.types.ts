import type {
  StripeCardCvcElementChangeEvent,
  StripeCardExpiryElementChangeEvent,
  StripeCardNumberElementChangeEvent,
} from "@stripe/stripe-js";

export type CardSource = "saved" | "new";

export type CardFieldChangeEvent =
  | StripeCardNumberElementChangeEvent
  | StripeCardExpiryElementChangeEvent
  | StripeCardCvcElementChangeEvent;

export interface ConfirmCardPaymentVariables {
  cardSource: CardSource;
  savedCardId: string | undefined;
  isSaveCardChecked: boolean;
}
