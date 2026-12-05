import type { UserResponse } from "@khrumko-pizza/types";
import { Expose, Type } from "class-transformer";

import { SavedAddressResponseDto } from "./saved-address-response.dto.js";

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

  @Expose()
  @Type(() => SavedAddressResponseDto)
  address!: SavedAddressResponseDto | null;
}
