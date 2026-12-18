import type { AddCartItemRequest } from "@khrumko-pizza/types";
import { IsUUID } from "class-validator";

export class AddCartItemDto implements AddCartItemRequest {
  @IsUUID()
  variantId!: string;
}
