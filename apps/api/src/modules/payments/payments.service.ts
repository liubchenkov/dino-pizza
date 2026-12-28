import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { SavedCardResponseDto } from "./dto/saved-card-response.dto.js";
import { PaymentCustomerRepository } from "./payment-customer.repository.js";
import { PaymentsMapper } from "./payments.mapper.js";
import type {
  CreatedPaymentIntent,
  CreatePaymentIntentParams,
  StripeCardPaymentMethod,
} from "./payments.types.js";

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly customers: PaymentCustomerRepository,
    private readonly stripe: Stripe,
    private readonly config: ConfigService<EnvironmentVariables, true>,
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

  async cancelPayment(paymentIntentId: string): Promise<void> {
    const intent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status === "canceled") return;
    if (intent.status === "succeeded" || intent.status === "processing") {
      throw new ConflictException("Payment status changed");
    }
    await this.stripe.paymentIntents.cancel(
      paymentIntentId,
      { cancellation_reason: "requested_by_customer" },
      { idempotencyKey: `cancel-${paymentIntentId}` },
    );
  }

  async refundPayment(paymentIntentId: string): Promise<void> {
    const refund = await this.stripe.refunds.create(
      { payment_intent: paymentIntentId, reason: "requested_by_customer" },
      { idempotencyKey: `refund-${paymentIntentId}` },
    );
    if (refund.status !== "succeeded" && refund.status !== "pending") {
      throw new ConflictException("Refund was not accepted");
    }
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

  async listSavedCards(userId: string): Promise<SavedCardResponseDto[]> {
    const customer = await this.customers.findOneByUser(userId);
    if (!customer) {
      return [];
    }

    const paymentMethods = await this.stripe.customers.listPaymentMethods(
      customer.stripeCustomerId,
      { type: "card", limit: 100 },
    );

    const seenFingerprints = new Set<string>();
    const uniqueCards = paymentMethods.data.filter(
      (paymentMethod): paymentMethod is StripeCardPaymentMethod => {
        const fingerprint = paymentMethod.card?.fingerprint;
        if (!paymentMethod.card || !fingerprint) {
          return Boolean(paymentMethod.card);
        }
        if (seenFingerprints.has(fingerprint)) {
          return false;
        }
        seenFingerprints.add(fingerprint);
        return true;
      },
    );

    return PaymentsMapper.toSavedCardResponseArray(uniqueCards);
  }

  constructWebhookEvent(
    rawBody: Buffer | undefined,
    signature: string | undefined,
  ): Stripe.Event {
    if (!rawBody || !signature) {
      this.logger.warn(
        { reason: rawBody ? "missing_signature" : "missing_payload" },
        "Payment webhook rejected",
      );
      throw new BadRequestException("Missing webhook payload or signature");
    }

    try {
      return this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.config.getOrThrow("STRIPE_WEBHOOK_SECRET"),
      );
    } catch (error) {
      if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
        this.logger.warn(
          { reason: "invalid_signature" },
          "Payment webhook rejected",
        );
        throw new BadRequestException("Invalid webhook signature");
      }
      throw error;
    }
  }
}
