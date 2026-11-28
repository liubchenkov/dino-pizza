import type { CartItemResponse } from "@khrumko-pizza/types";
import { Expose, Transform } from "class-transformer";

// The source is a serialized CartItem with `productSize.product` populated;
// the response flattens it.
type SerializedCartItem = {
  quantity: number;
  productSize: {
    type: string;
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
  @fromItem((item) => item.productSize.product.id)
  productId!: string;

  @Expose()
  @fromItem((item) => item.productSize.product.name)
  name!: string;

  @Expose()
  @fromItem((item) => item.productSize.product.img)
  img!: string;

  @Expose()
  @fromItem((item) => item.productSize.type)
  size!: string;

  @Expose()
  @fromItem((item) => item.productSize.price)
  unitPrice!: number;

  @Expose()
  quantity!: number;

  @Expose()
  @fromItem((item) => item.productSize.price * item.quantity)
  linePrice!: number;
}
