import type { PlaceOrderResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class PlaceOrderResponseDto implements PlaceOrderResponse {
  @Expose({ name: "id" })
  orderId!: string;
}
