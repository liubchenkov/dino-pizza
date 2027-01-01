import { ORDER_DELIVERY_TRANSITIONS } from "./orders.constants.js";
import { OrderRepository } from "./orders.repository.js";

describe("OrderRepository status transitions", () => {
  const repository = Object.create(
    OrderRepository.prototype,
  ) as OrderRepository;
  const nativeUpdate = vi.fn();

  beforeEach(() => {
    nativeUpdate.mockReset().mockResolvedValue(0);
    repository.nativeUpdate = nativeUpdate;
  });

  it.each([
    ["preparing", "delivering", "2026-12-30T11:55:00.000Z"],
    ["delivering", "delivered", "2026-12-30T11:50:00.000Z"],
  ] as const)(
    "advances every due order from %s to %s",
    async (from, to, paidBefore) => {
      nativeUpdate.mockResolvedValue(3);

      await expect(
        repository.advanceDueDeliveries(
          ORDER_DELIVERY_TRANSITIONS[to],
          new Date("2026-12-30T12:00:00.000Z"),
        ),
      ).resolves.toBe(3);

      expect(nativeUpdate).toHaveBeenCalledExactlyOnceWith(
        { status: from, paidAt: { $lte: new Date(paidBefore) } },
        { status: to },
      );
    },
  );

  it("restricts late Stripe events to unpaid orders", async () => {
    await expect(repository.confirmPayment("pi_1")).resolves.toBeNull();
    await repository.markPaymentFailed("pi_1");
    const unpaid = {
      stripePaymentIntentId: "pi_1",
      status: { $in: ["pending_payment", "payment_failed"] },
    };
    expect(nativeUpdate).toHaveBeenCalledWith(unpaid, {
      status: "preparing",
      paidAt: expect.any(Date),
    });
    expect(nativeUpdate).toHaveBeenCalledWith(unpaid, {
      status: "payment_failed",
    });
  });
});
