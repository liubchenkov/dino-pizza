import { plainToInstance } from "class-transformer";

import { SavedCardResponseDto } from "./dto/saved-card-response.dto.js";
import type { StripeCardPaymentMethod } from "./payments.types.js";

export class PaymentsMapper {
  static toSavedCardResponse(
    paymentMethod: StripeCardPaymentMethod,
  ): SavedCardResponseDto {
    const { card } = paymentMethod;

    return plainToInstance(
      SavedCardResponseDto,
      {
        id: paymentMethod.id,
        brand: card.brand,
        last4: card.last4,
        expMonth: card.exp_month,
        expYear: card.exp_year,
      },
      { excludeExtraneousValues: true },
    );
  }

  static toSavedCardResponseArray(
    paymentMethods: StripeCardPaymentMethod[],
  ): SavedCardResponseDto[] {
    return paymentMethods.map((paymentMethod) =>
      PaymentsMapper.toSavedCardResponse(paymentMethod),
    );
  }
}
