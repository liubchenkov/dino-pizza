import { InternalServerErrorException } from "@nestjs/common";
import type Stripe from "stripe";

import type { PaymentCustomerRepository } from "./payment-customer.repository.js";
import { PaymentsService } from "./payments.service.js";

describe("PaymentsService", () => {
  const findOneByUser = vi.fn();
  const findOneByUserOrFail = vi.fn();
  const insertIfNotExists = vi.fn();
  const createCustomer = vi.fn();
  const createPaymentIntent = vi.fn();
  const retrievePaymentIntent = vi.fn();
  const service = new PaymentsService(
    {
      findOneByUser,
      findOneByUserOrFail,
      insertIfNotExists,
    } as unknown as PaymentCustomerRepository,
    {
      customers: { create: createCustomer },
      paymentIntents: {
        create: createPaymentIntent,
        retrieve: retrievePaymentIntent,
      },
    } as unknown as Stripe,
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
});
