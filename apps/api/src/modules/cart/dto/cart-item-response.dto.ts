import type { CartItemResponse } from "@khrumko-pizza/types";
import { Expose, Transform } from "class-transformer";

type SerializedCartItem = {
  quantity: number;
  variant: {
    size: string;
    crust: string | null;
    price: number;
    product: { id: string; name: string; img: string };
  };
};

const fromItem = <T>(read: (item: SerializedCartItem) => T) =>
  Transform(({ obj }: { obj: SerializedCartItem }) => read(obj));

export class CartItemResponseDto implements CartItemResponse {
  @Expose()
  id!: string;

  @Expose()
  @fromItem((item) => item.variant.product.id)
  productId!: string;

  @Expose()
  @fromItem((item) => item.variant.product.name)
  name!: string;

  @Expose()
  @fromItem((item) => item.variant.product.img)
  img!: string;

  @Expose()
  @fromItem((item) => item.variant.size)
  size!: string;

  @Expose()
  @fromItem((item) => item.variant.crust)
  crust!: string | null;

  @Expose()
  @fromItem((item) => item.variant.price)
  unitPrice!: number;

  @Expose()
  quantity!: number;

  @Expose()
  @fromItem((item) => item.variant.price * item.quantity)
  linePrice!: number;
}
