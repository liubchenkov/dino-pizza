import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import Stripe from "stripe";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import { SavedCardResponseDto } from "./dto/saved-card-response.dto.js";
import type { PaymentCustomerRepository } from "./payment-customer.repository.js";
import { PaymentsService } from "./payments.service.js";

describe("PaymentsService", () => {
  const findOneByUser = vi.fn();
  const findOneByUserOrFail = vi.fn();
  const insertIfNotExists = vi.fn();
  const createCustomer = vi.fn();
  const listPaymentMethods = vi.fn();
  const createPaymentIntent = vi.fn();
  const retrievePaymentIntent = vi.fn();
  const cancel = vi.fn();
  const refund = vi.fn();
  const constructEvent = vi.fn();
  const getOrThrow = vi.fn();
  const service = new PaymentsService(
    {
      findOneByUser,
      findOneByUserOrFail,
      insertIfNotExists,
    } as unknown as PaymentCustomerRepository,
    {
      customers: {
        create: createCustomer,
        listPaymentMethods,
      },
      refunds: { create: refund },
      paymentIntents: {
        cancel,
        create: createPaymentIntent,
        retrieve: retrievePaymentIntent,
      },
      webhooks: { constructEvent },
    } as unknown as Stripe,
    { getOrThrow } as unknown as ConfigService<EnvironmentVariables, true>,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("getOrCreateCustomerId", () => {
    it("returns the stored customer without calling Stripe", async () => {
      findOneByUser.mockResolvedValue({ stripeCustomerId: "cus_stored" });

      await expect(service.getOrCreateCustomerId("user-1")).resolves.toBe(
        "cus_stored",
      );

      expect(findOneByUser).toHaveBeenCalledWith("user-1");
      expect(createCustomer).not.toHaveBeenCalled();
      expect(insertIfNotExists).not.toHaveBeenCalled();
    });

    it("creates a Stripe customer with a per-user idempotency key and stores it", async () => {
      findOneByUser.mockResolvedValue(null);
      createCustomer.mockResolvedValue({ id: "cus_new" });
      findOneByUserOrFail.mockResolvedValue({ stripeCustomerId: "cus_new" });

      await expect(service.getOrCreateCustomerId("user-1")).resolves.toBe(
        "cus_new",
      );

      expect(createCustomer).toHaveBeenCalledWith(
        { metadata: { userId: "user-1" } },
        { idempotencyKey: "customer-user-1" },
      );
      expect(insertIfNotExists).toHaveBeenCalledWith("user-1", "cus_new");
    });

    it("returns the row stored by a parallel request that won the insert", async () => {
      findOneByUser.mockResolvedValue(null);
      createCustomer.mockResolvedValue({ id: "cus_lost" });
      findOneByUserOrFail.mockResolvedValue({ stripeCustomerId: "cus_won" });

      await expect(service.getOrCreateCustomerId("user-1")).resolves.toBe(
        "cus_won",
      );

      expect(findOneByUserOrFail).toHaveBeenCalledWith("user-1");
    });
  });

  describe("createPaymentIntent", () => {
    const params = {
      userId: "user-1",
      orderId: "order-1",
      amount: 4200,
      saveCard: false,
    };

    beforeEach(() => {
      findOneByUser.mockResolvedValue({ stripeCustomerId: "cus_stored" });
      createPaymentIntent.mockResolvedValue({
        id: "pi_1",
        client_secret: "pi_1_secret",
      });
    });

    it("creates a PLN intent for the user's customer with a per-order idempotency key", async () => {
      await expect(service.createPaymentIntent(params)).resolves.toEqual({
        paymentIntentId: "pi_1",
        clientSecret: "pi_1_secret",
      });

      expect(createPaymentIntent).toHaveBeenCalledWith(
        {
          amount: 4200,
          currency: "pln",
          customer: "cus_stored",
          metadata: { orderId: "order-1" },
        },
        { idempotencyKey: "order-order-1" },
      );
    });

    it("does not send setup_future_usage when the card is not saved", async () => {
      await service.createPaymentIntent(params);

      const [intentParams] = createPaymentIntent.mock.calls[0];
      expect(intentParams.setup_future_usage).toBeUndefined();
    });

    it("sets up the card for on-session reuse when the card is saved", async () => {
      await service.createPaymentIntent({ ...params, saveCard: true });

      const [intentParams] = createPaymentIntent.mock.calls[0];
      expect(intentParams).toHaveProperty("setup_future_usage", "on_session");
    });

    it("throws when Stripe returns no client secret", async () => {
      createPaymentIntent.mockResolvedValue({
        id: "pi_1",
        client_secret: null,
      });

      await expect(service.createPaymentIntent(params)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe("cancelPayment", () => {
    it("cancels an open intent with an idempotency key", async () => {
      retrievePaymentIntent.mockResolvedValue({
        status: "requires_payment_method",
      });
      await service.cancelPayment("pi_1");
      expect(cancel).toHaveBeenCalledWith(
        "pi_1",
        { cancellation_reason: "requested_by_customer" },
        { idempotencyKey: "cancel-pi_1" },
      );
    });

    it("recognizes an already cancelled intent on retry", async () => {
      retrievePaymentIntent.mockResolvedValue({ status: "canceled" });
      await service.cancelPayment("pi_1");
      expect(cancel).not.toHaveBeenCalled();
    });

    it.each(["processing", "succeeded"])(
      "does not cancel a payment that became %s",
      async (status) => {
        retrievePaymentIntent.mockResolvedValue({ status });
        await expect(service.cancelPayment("pi_1")).rejects.toThrow(
          ConflictException,
        );
        expect(cancel).not.toHaveBeenCalled();
        expect(refund).not.toHaveBeenCalled();
      },
    );
  });

  describe("refundPayment", () => {
    it.each(["pending", "succeeded"])(
      "accepts a %s refund with an idempotency key",
      async (status) => {
        refund.mockResolvedValue({ status });
        await service.refundPayment("pi_1");
        expect(refund).toHaveBeenCalledWith(
          { payment_intent: "pi_1", reason: "requested_by_customer" },
          { idempotencyKey: "refund-pi_1" },
        );
      },
    );
    it("does not accept failed refunds", async () => {
      refund.mockResolvedValue({ status: "failed" });
      await expect(service.refundPayment("pi_1")).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe("getClientSecret", () => {
    it("retrieves the intent from Stripe and returns its client secret", async () => {
      retrievePaymentIntent.mockResolvedValue({
        id: "pi_1",
        client_secret: "pi_1_secret",
      });

      await expect(service.getClientSecret("pi_1")).resolves.toBe(
        "pi_1_secret",
      );

      expect(retrievePaymentIntent).toHaveBeenCalledWith("pi_1");
    });

    it("throws when Stripe returns no client secret", async () => {
      retrievePaymentIntent.mockResolvedValue({
        id: "pi_1",
        client_secret: null,
      });

      await expect(service.getClientSecret("pi_1")).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe("listSavedCards", () => {
    const card = (id: string, fingerprint: string | null) => ({
      id,
      card: {
        brand: "visa",
        last4: "4242",
        exp_month: 12,
        exp_year: 2030,
        fingerprint,
      },
    });

    it("returns an empty list without calling Stripe for a user with no customer", async () => {
      findOneByUser.mockResolvedValue(null);

      await expect(service.listSavedCards("user-1")).resolves.toStrictEqual([]);

      expect(listPaymentMethods).not.toHaveBeenCalled();
      expect(createCustomer).not.toHaveBeenCalled();
    });

    it("lists the card payment methods of the user's customer", async () => {
      findOneByUser.mockResolvedValue({ stripeCustomerId: "cus_stored" });
      listPaymentMethods.mockResolvedValue({ data: [card("pm_1", "fp_1")] });

      await expect(service.listSavedCards("user-1")).resolves.toStrictEqual([
        Object.assign(new SavedCardResponseDto(), {
          id: "pm_1",
          brand: "visa",
          last4: "4242",
          expMonth: 12,
          expYear: 2030,
        }),
      ]);

      expect(findOneByUser).toHaveBeenCalledWith("user-1");
      expect(listPaymentMethods).toHaveBeenCalledWith("cus_stored", {
        type: "card",
        limit: 100,
      });
    });

    it("keeps only the newest payment method of the same card", async () => {
      findOneByUser.mockResolvedValue({ stripeCustomerId: "cus_stored" });
      listPaymentMethods.mockResolvedValue({
        data: [
          card("pm_new", "fp_1"),
          card("pm_other", "fp_2"),
          card("pm_old", "fp_1"),
        ],
      });

      const result = await service.listSavedCards("user-1");

      expect(result.map(({ id }) => id)).toStrictEqual(["pm_new", "pm_other"]);
    });

    it("keeps cards without a fingerprint and drops payment methods without a card", async () => {
      findOneByUser.mockResolvedValue({ stripeCustomerId: "cus_stored" });
      listPaymentMethods.mockResolvedValue({
        data: [
          card("pm_1", null),
          card("pm_2", null),
          { id: "pm_no_card", card: undefined },
        ],
      });

      const result = await service.listSavedCards("user-1");

      expect(result.map(({ id }) => id)).toStrictEqual(["pm_1", "pm_2"]);
    });
  });

  describe("constructWebhookEvent", () => {
    const rawBody = Buffer.from('{"id":"evt_1"}');

    beforeEach(() => {
      getOrThrow.mockReturnValue("whsec_test");
    });

    it("verifies the raw body with the signature and the webhook secret", () => {
      const event = { id: "evt_1" } as Stripe.Event;
      constructEvent.mockReturnValue(event);

      expect(service.constructWebhookEvent(rawBody, "t=1,v1=abc")).toBe(event);

      expect(getOrThrow).toHaveBeenCalledWith("STRIPE_WEBHOOK_SECRET");
      expect(constructEvent).toHaveBeenCalledWith(
        rawBody,
        "t=1,v1=abc",
        "whsec_test",
      );
    });

    it.each([
      ["the raw body", undefined, "t=1,v1=abc"],
      ["the signature", rawBody, undefined],
    ])("throws 400 without %s", (_, body, signature) => {
      expect(() => service.constructWebhookEvent(body, signature)).toThrow(
        BadRequestException,
      );

      expect(constructEvent).not.toHaveBeenCalled();
    });

    it("throws 400 for an invalid signature", () => {
      constructEvent.mockImplementation(() => {
        throw new Stripe.errors.StripeSignatureVerificationError(
          "t=1,v1=bad",
          rawBody,
          { message: "No signatures found" },
        );
      });

      expect(() =>
        service.constructWebhookEvent(rawBody, "t=1,v1=bad"),
      ).toThrow(BadRequestException);
    });

    it("rethrows other errors unchanged", () => {
      const error = new Error("Missing STRIPE_WEBHOOK_SECRET");
      getOrThrow.mockImplementation(() => {
        throw error;
      });

      expect(() =>
        service.constructWebhookEvent(rawBody, "t=1,v1=abc"),
      ).toThrow(error);
    });
  });
});
