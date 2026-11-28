import { serialize } from "@mikro-orm/core";
import { plainToInstance } from "class-transformer";

import type { CartItemWithProduct } from "./cart-item.repository.js";
import type { CartTotals } from "./cart.types.js";
import { CartResponseDto } from "./dto/cart-response.dto.js";

export class CartMapper {
  static toResponse(
    items: CartItemWithProduct[],
    totals: CartTotals,
  ): CartResponseDto {
    return plainToInstance(
      CartResponseDto,
      {
        items: serialize(items, { populate: ["productSize.product"] }),
        ...totals,
      },
      { excludeExtraneousValues: true },
    );
  }
}
