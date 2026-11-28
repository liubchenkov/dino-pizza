import { IsUUID } from "class-validator";

export class CartItemParamsDto {
  @IsUUID()
  itemId!: string;
}
