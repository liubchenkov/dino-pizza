import type { PlaceOrderResponse } from "@dino-pizza/types";
import { Expose } from "class-transformer";

export class PlaceOrderResponseDto implements PlaceOrderResponse {
  @Expose({ name: "id" })
  orderId!: string;
}
