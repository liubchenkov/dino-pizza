import { Body, Controller, Put } from "@nestjs/common";

import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";

import { SaveAddressDto } from "./dto/save-address.dto.js";
import { UsersService } from "./users.service.js";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Put("me/address")
  saveAddress(@CurrentUserId() userId: string, @Body() dto: SaveAddressDto) {
    return this.usersService.saveAddress(userId, dto);
  }
}
