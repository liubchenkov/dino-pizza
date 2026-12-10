import "reflect-metadata";
import { SavedCardResponseDto } from "./dto/saved-card-response.dto.js";
import { PaymentsMapper } from "./payments.mapper.js";
import type { StripeCardPaymentMethod } from "./payments.types.js";

const cardPaymentMethod = (id: string): StripeCardPaymentMethod =>
  ({
    id,
    object: "payment_method",
    customer: "cus_1",
    type: "card",
    card: {
      brand: "visa",
      last4: "4242",
      exp_month: 12,
      exp_year: 2030,
      fingerprint: "fp_1",
      country: "PL",
    },
  }) as unknown as StripeCardPaymentMethod;

describe("PaymentsMapper", () => {
  describe("toSavedCardResponse", () => {
    it("returns exactly the id, brand, last 4 digits and expiry", () => {
      expect(
        PaymentsMapper.toSavedCardResponse(cardPaymentMethod("pm_1")),
      ).toStrictEqual(
        Object.assign(new SavedCardResponseDto(), {
          id: "pm_1",
          brand: "visa",
          last4: "4242",
          expMonth: 12,
          expYear: 2030,
        }),
      );
    });
  });

  describe("toSavedCardResponseArray", () => {
    it("maps every payment method in order", () => {
      const result = PaymentsMapper.toSavedCardResponseArray([
        cardPaymentMethod("pm_1"),
        cardPaymentMethod("pm_2"),
      ]);

      expect(result.map((card) => card.id)).toStrictEqual(["pm_1", "pm_2"]);
      expect(result[0]).toBeInstanceOf(SavedCardResponseDto);
    });
  });
});
