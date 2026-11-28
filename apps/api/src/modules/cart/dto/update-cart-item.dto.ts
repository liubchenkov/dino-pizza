import type { UpdateCartItemRequest } from "@khrumko-pizza/types";
import { IsInt, Max, Min } from "class-validator";

import { CART_ITEM_MAX_QUANTITY } from "../cart.constants.js";

export class UpdateCartItemDto implements UpdateCartItemRequest {
  @IsInt()
  @Min(1)
  @Max(CART_ITEM_MAX_QUANTITY)
  quantity!: number;
}
