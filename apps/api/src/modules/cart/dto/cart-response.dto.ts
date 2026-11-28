import type { CartResponse } from "@khrumko-pizza/types";
import { Expose, Type } from "class-transformer";

import { CartItemResponseDto } from "./cart-item-response.dto.js";

export class CartResponseDto implements CartResponse {
  @Expose()
  @Type(() => CartItemResponseDto)
  items!: CartItemResponseDto[];

  @Expose()
  totalQuantity!: number;

  @Expose()
  totalPrice!: number;
}
