import { Injectable, NotFoundException } from "@nestjs/common";

import { ProductsService } from "@/modules/products/products.service.js";

import type { CartItem } from "./cart-item.entity.js";
import {
  CartItemRepository,
  type CartItemWithProduct,
} from "./cart-item.repository.js";
import { CartMapper } from "./cart.mapper.js";
import type { CartTotals } from "./cart.types.js";
import type { AddCartItemDto } from "./dto/add-cart-item.dto.js";
import type { CartResponseDto } from "./dto/cart-response.dto.js";
import type { UpdateCartItemDto } from "./dto/update-cart-item.dto.js";

@Injectable()
export class CartService {
  constructor(
    private readonly cartItems: CartItemRepository,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(userId: string): Promise<CartResponseDto> {
    const items = await this.cartItems.findByUser(userId);

    return CartMapper.toResponse(items, getTotals(items));
  }

  async clearCart(userId: string): Promise<void> {
    await this.cartItems.deleteByUser(userId);
  }

  getItemsWithProducts(userId: string): Promise<CartItemWithProduct[]> {
    return this.cartItems.findByUser(userId);
  }

  async addItem(userId: string, dto: AddCartItemDto): Promise<CartResponseDto> {
    const productSizeId = await this.productsService.getDefaultSizeId(
      dto.productId,
    );
    await this.cartItems.addOrIncrement(userId, productSizeId);

    return this.getCart(userId);
  }

  async updateItem(
    userId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const item = await this.getOwnItem(userId, itemId);
    item.quantity = dto.quantity;
    await this.cartItems.flush();

    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string): Promise<CartResponseDto> {
    const item = await this.getOwnItem(userId, itemId);
    await this.cartItems.remove(item).flush();

    return this.getCart(userId);
  }

  private async getOwnItem(userId: string, itemId: string): Promise<CartItem> {
    const item = await this.cartItems.findOneByIdAndUser(itemId, userId);
    if (!item) {
      throw new NotFoundException("Cart item not found");
    }

    return item;
  }
}

function getTotals(items: CartItemWithProduct[]): CartTotals {
  return items.reduce<CartTotals>(
    (totals, item) => ({
      totalQuantity: totals.totalQuantity + item.quantity,
      totalPrice:
        totals.totalPrice + item.productSize.getEntity().price * item.quantity,
    }),
    { totalQuantity: 0, totalPrice: 0 },
  );
}
