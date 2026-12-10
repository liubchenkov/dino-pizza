import type Stripe from "stripe";

export interface CreatePaymentIntentParams {
  userId: string;
  orderId: string;
  amount: number;
  saveCard: boolean;
}

export interface CreatedPaymentIntent {
  paymentIntentId: string;
  clientSecret: string;
}

export type StripeCardPaymentMethod = Stripe.PaymentMethod & {
  card: Stripe.PaymentMethod.Card;
};
