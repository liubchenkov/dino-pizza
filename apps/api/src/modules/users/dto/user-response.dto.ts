import type { UserResponse } from "@khrumko-pizza/types";
import { Expose } from "class-transformer";

export class UserResponseDto implements UserResponse {
  @Expose()
  id!: string;

  @Expose()
  email!: string;

  @Expose()
  firstname!: string;

  @Expose()
  middlename!: string | null;

  @Expose()
  lastname!: string | null;

  @Expose()
  phone!: string | null;

  @Expose()
  city!: string | null;

  @Expose()
  avatarUrl!: string | null;
}
