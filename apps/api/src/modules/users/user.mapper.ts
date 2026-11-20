import { serialize } from "@mikro-orm/core";
import { plainToInstance } from "class-transformer";

import { UserResponseDto } from "./dto/user-response.dto.js";
import { User } from "./user.entity.js";

export class UserMapper {
  static toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, serialize(user), {
      excludeExtraneousValues: true,
    });
  }

  static toResponseArray(users: User[]): UserResponseDto[] {
    return plainToInstance(UserResponseDto, serialize(users), {
      excludeExtraneousValues: true,
    });
  }
}
