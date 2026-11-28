import type { OrderResponse, OrderStatus } from "@khrumko-pizza/types";
import { Expose, Transform, Type } from "class-transformer";

import { DeliveryAddressResponseDto } from "./delivery-address-response.dto.js";
import { OrderItemResponseDto } from "./order-item-response.dto.js";

export class OrderResponseDto implements OrderResponse {
  @Expose()
  id!: string;

  @Expose()
  status!: OrderStatus;

  @Expose()
  totalPrice!: number;

  @Expose()
  @Transform(({ value }: { value: Date | string }) =>
    value instanceof Date ? value.toISOString() : value,
  )
  createdAt!: string;

  @Expose()
  @Type(() => DeliveryAddressResponseDto)
  address!: DeliveryAddressResponseDto;

  @Expose()
  @Type(() => OrderItemResponseDto)
  items!: OrderItemResponseDto[];
}
