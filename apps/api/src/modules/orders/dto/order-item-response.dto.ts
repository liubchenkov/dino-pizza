import type { OrderItemResponse } from "@khrumko-pizza/types";
import { Expose, Transform } from "class-transformer";

type SerializedOrderItem = {
  variant: { product: { img: string } } | null;
};

export class OrderItemResponseDto implements OrderItemResponse {
  @Expose()
  name!: string;

  @Expose()
  @Transform(
    ({ obj }: { obj: SerializedOrderItem }) => obj.variant?.product.img ?? null,
  )
  img!: string | null;

  @Expose()
  size!: string;

  @Expose()
  crust!: string | null;

  @Expose()
  unitPrice!: number;

  @Expose()
  quantity!: number;
}
