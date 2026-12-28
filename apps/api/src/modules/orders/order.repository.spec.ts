import { OrderRepository } from "./order.repository.js";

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
    ["preparing", "delivering"],
    ["delivering", "delivered"],
  ] as const)("advances only from %s to %s", async (current, next) => {
    nativeUpdate.mockResolvedValue(1);
    expect(await repository.advanceDelivery("order-1", next)).toBe(true);
    expect(nativeUpdate).toHaveBeenCalledWith(
      { id: "order-1", status: current },
      { status: next },
    );
  });

  it("reports a rejected delivery transition", async () => {
    expect(await repository.advanceDelivery("order-1", "delivering")).toBe(
      false,
    );
  });

  it("restricts late Stripe events to unpaid orders", async () => {
    await expect(repository.markPaid("pi_1")).resolves.toBeNull();
    await repository.markFailed("pi_1");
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
