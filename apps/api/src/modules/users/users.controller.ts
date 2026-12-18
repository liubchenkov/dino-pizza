import { Body, Controller, Put } from "@nestjs/common";

import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";

import { SaveAddressDto } from "./dto/save-address.dto.js";
import { UpdateProfileDto } from "./dto/update-profile.dto.js";
import { UsersService } from "./users.service.js";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Put("me/profile")
  updateProfile(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Put("me/address")
  saveAddress(@CurrentUserId() userId: string, @Body() dto: SaveAddressDto) {
    return this.usersService.saveAddress(userId, dto);
  }
}
