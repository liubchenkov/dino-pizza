import type { RegisterRequest } from "@khrumko-pizza/types";
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

import { Trim } from "@/common/decorators/trim.decorator.js";

export class RegisterDto implements RegisterRequest {
  @Trim()
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @Trim()
  @IsString()
  @MaxLength(128)
  @IsNotEmpty()
  firstname: string;
}
