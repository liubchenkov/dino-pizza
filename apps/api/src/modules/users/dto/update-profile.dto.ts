import type { UpdateProfileRequest } from "@khrumko-pizza/types";
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";

import { Trim } from "@/common/decorators/trim.decorator.js";

const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/;

export class UpdateProfileDto implements UpdateProfileRequest {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  firstname!: string;

  @Trim()
  @IsEmail()
  email!: string;

  @Trim()
  @IsOptional()
  @IsString()
  @Matches(PHONE_PATTERN)
  phone?: string;
}
