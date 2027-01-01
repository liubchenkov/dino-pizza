import { EntityManager } from "@mikro-orm/postgresql";
import { Injectable, NotFoundException } from "@nestjs/common";

import { ProductsService } from "@/modules/products/products.service.js";

import type { CartItem } from "./cart-item.entity.js";
import {
  CartItemRepository,
  type CartItemWithProduct,
} from "./cart-item.repository.js";
import { CartMapper } from "./cart.mapper.js";
import type { CartTotals, PurchasedItem } from "./cart.types.js";
import type { AddCartItemDto } from "./dto/add-cart-item.dto.js";
import type { CartResponseDto } from "./dto/cart-response.dto.js";
import type { UpdateCartItemDto } from "./dto/update-cart-item.dto.js";

@Injectable()
export class CartService {
  constructor(
    private readonly em: EntityManager,
    private readonly cartItems: CartItemRepository,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(userId: string): Promise<CartResponseDto> {
    const items = await this.cartItems.findAllForUser(userId);

    return CartMapper.toResponse(items, getTotals(items));
  }

  async removePurchasedItems(
    userId: string,
    purchased: readonly PurchasedItem[],
  ): Promise<void> {
    const quantities = new Map<string, number>();
    for (const { cartItemId, quantity } of purchased) {
      if (cartItemId) quantities.set(cartItemId, quantity);
    }
    if (!quantities.size) return;

    const items = await this.cartItems.findForCheckoutCleanup(userId, [
      ...quantities.keys(),
    ]);
    for (const item of items) {
      const purchasedQuantity = quantities.get(item.id);
      if (!purchasedQuantity) continue;
      if (item.quantity <= purchasedQuantity) {
        this.em.remove(item);
      } else {
        item.quantity -= purchasedQuantity;
      }
    }
  }

  getItemsWithProducts(userId: string): Promise<CartItemWithProduct[]> {
    return this.cartItems.findAllForUser(userId);
  }

  async addItem(userId: string, dto: AddCartItemDto): Promise<CartResponseDto> {
    await this.productsService.assertVariantExists(dto.variantId);
    await this.cartItems.addOrIncrement(userId, dto.variantId);

    return this.getCart(userId);
  }

  async updateItem(
    userId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const item = await this.getOwnItem(userId, itemId);
    item.quantity = dto.quantity;
    await this.em.flush();

    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string): Promise<CartResponseDto> {
    const item = await this.getOwnItem(userId, itemId);
    await this.em.remove(item).flush();

    return this.getCart(userId);
  }

  private async getOwnItem(userId: string, itemId: string): Promise<CartItem> {
    const item = await this.cartItems.findByIdForUser(itemId, userId);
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
        totals.totalPrice + item.variant.getEntity().price * item.quantity,
    }),
    { totalQuantity: 0, totalPrice: 0 },
  );
}
