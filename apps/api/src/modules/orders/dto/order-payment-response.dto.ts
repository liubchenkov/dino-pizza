import type { OrderPaymentResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class OrderPaymentResponseDto implements OrderPaymentResponse {
  @Expose()
  amount!: number;

  @Expose()
  clientSecret!: string;
}
