import type { AddCartItemRequest } from "@dino-pizza/types";
import { IsUUID } from "class-validator";

export class AddCartItemDto implements AddCartItemRequest {
  @IsUUID()
  variantId!: string;
}
