import { Injectable, InternalServerErrorException } from "@nestjs/common";
import Stripe from "stripe";

import { PaymentCustomerRepository } from "./payment-customer.repository.js";
import type {
  CreatedPaymentIntent,
  CreatePaymentIntentParams,
} from "./payments.types.js";

@Injectable()
export class PaymentsService {
  constructor(
    private readonly customers: PaymentCustomerRepository,
    private readonly stripe: Stripe,
  ) {}

  async getOrCreateCustomerId(userId: string): Promise<string> {
    const existing = await this.customers.findOneByUser(userId);
    if (existing) {
      return existing.stripeCustomerId;
    }

    const created = await this.stripe.customers.create(
      { metadata: { userId } },
      { idempotencyKey: `customer-${userId}` },
    );
    await this.customers.insertIfNotExists(userId, created.id);

    const stored = await this.customers.findOneByUserOrFail(userId);
    return stored.stripeCustomerId;
  }

  async createPaymentIntent({
    userId,
    orderId,
    amount,
    saveCard,
  }: CreatePaymentIntentParams): Promise<CreatedPaymentIntent> {
    const customerId = await this.getOrCreateCustomerId(userId);

    const setupFutureUsage = saveCard ? "on_session" : undefined;

    const paymentIntent = await this.stripe.paymentIntents.create(
      {
        amount,
        currency: "pln",
        customer: customerId,
        metadata: { orderId },
        setup_future_usage: setupFutureUsage,
      },
      { idempotencyKey: `order-${orderId}` },
    );

    if (!paymentIntent.client_secret) {
      throw new InternalServerErrorException(
        "Stripe returned a payment intent without a client secret",
      );
    }

    return {
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
    };
  }

  async getClientSecret(paymentIntentId: string): Promise<string> {
    const paymentIntent =
      await this.stripe.paymentIntents.retrieve(paymentIntentId);

    if (!paymentIntent.client_secret) {
      throw new InternalServerErrorException(
        "Stripe returned a payment intent without a client secret",
      );
    }

    return paymentIntent.client_secret;
  }
}
