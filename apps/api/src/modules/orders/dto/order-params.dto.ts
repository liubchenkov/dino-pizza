import { IsUUID } from "class-validator";

export class OrderParamsDto {
  @IsUUID()
  orderId!: string;
}
