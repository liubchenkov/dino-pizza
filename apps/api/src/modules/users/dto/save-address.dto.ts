import type { SaveAddressRequest } from "@khrumko-pizza/types";
import {
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

import { Trim } from "@/common/decorators/trim.decorator.js";

export class SaveAddressDto implements SaveAddressRequest {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city!: string;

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

  @IsNumber()
  @IsLatitude()
  latitude!: number;

  @IsNumber()
  @IsLongitude()
  longitude!: number;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  entrance?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  doorCode?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  floor?: string;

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
