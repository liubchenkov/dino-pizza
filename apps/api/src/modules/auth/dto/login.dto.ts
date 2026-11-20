import type { LoginRequest } from "@khrumko-pizza/types";
import { IsEmail, IsString, MaxLength } from "class-validator";

import { Trim } from "@/common/decorators/trim.decorator.js";

export class LoginDto implements LoginRequest {
  @Trim()
  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(128)
  password: string;
}
