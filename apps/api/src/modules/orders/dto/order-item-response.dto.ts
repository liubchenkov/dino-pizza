import type { OrderItemResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class OrderItemResponseDto implements OrderItemResponse {
  @Expose()
  name!: string;

  @Expose()
  size!: string;

  @Expose()
  unitPrice!: number;

  @Expose()
  quantity!: number;
}
