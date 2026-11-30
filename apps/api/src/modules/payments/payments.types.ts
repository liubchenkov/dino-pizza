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
