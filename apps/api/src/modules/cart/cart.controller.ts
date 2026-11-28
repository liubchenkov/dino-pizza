import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";

import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";

import { CartService } from "./cart.service.js";
import { AddCartItemDto } from "./dto/add-cart-item.dto.js";
import { CartItemParamsDto } from "./dto/cart-item-params.dto.js";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto.js";

@Controller("cart")
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUserId() userId: string) {
    return this.cartService.getCart(userId);
  }

  @Post("items")
  addItem(@CurrentUserId() userId: string, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(userId, dto);
  }

  @Patch("items/:itemId")
  updateItem(
    @CurrentUserId() userId: string,
    @Param() params: CartItemParamsDto,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(userId, params.itemId, dto);
  }

  @Delete("items/:itemId")
  removeItem(
    @CurrentUserId() userId: string,
    @Param() params: CartItemParamsDto,
  ) {
    return this.cartService.removeItem(userId, params.itemId);
  }
}
