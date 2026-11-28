export type PaymentMethod = "card" | "jbPay";

export type CheckoutValues = {
  phone: string;
  paymentMethod: PaymentMethod;
  payWithoutBinding: boolean;
};
