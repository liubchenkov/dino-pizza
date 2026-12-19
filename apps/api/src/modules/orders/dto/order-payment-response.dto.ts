import type { OrderPaymentResponse } from "@dino-pizza/types";
import { Expose } from "class-transformer";

export class OrderPaymentResponseDto implements OrderPaymentResponse {
  @Expose()
  amount!: number;

  @Expose()
  clientSecret!: string;
}
