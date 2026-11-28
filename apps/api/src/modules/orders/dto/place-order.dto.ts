import type {
  DeliveryAddressRequest,
  PlaceOrderRequest,
} from "@khrumko-pizza/types";
import { Type } from "class-transformer";
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  ValidateNested,
} from "class-validator";

import { Trim } from "@/common/decorators/trim.decorator.js";

export class DeliveryAddressDto implements DeliveryAddressRequest {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  street!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  house!: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  apartment?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  courierComment?: string;
}

export class PlaceOrderDto implements PlaceOrderRequest {
  @Trim()
  @IsPhoneNumber("PL")
  phone!: string;

  // @IsObject: without it ValidateNested lets a missing or primitive value through.
  @IsObject()
  @ValidateNested()
  @Type(() => DeliveryAddressDto)
  address!: DeliveryAddressDto;
}
