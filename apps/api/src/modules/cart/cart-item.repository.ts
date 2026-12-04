import { type Loaded, raw } from "@mikro-orm/core";
import { v7 as uuidv7 } from "uuid";

import { BaseRepository } from "@/database/base.repository.js";

import type { CartItem } from "./cart-item.entity.js";
import { CART_ITEM_MAX_QUANTITY } from "./cart.constants.js";

export type CartItemWithProduct = Loaded<CartItem, "productSize.product">;

export class CartItemRepository extends BaseRepository<CartItem> {
  findByUser(userId: string): Promise<CartItemWithProduct[]> {
    return this.find(
      { user: userId },
      {
        populate: ["productSize.product"],
        orderBy: { createdAt: "asc", id: "asc" },
      },
    );
  }

  findOneByIdAndUser(id: string, userId: string): Promise<CartItem | null> {
    return this.findOne({ id, user: userId });
  }

  async deleteByUser(userId: string): Promise<void> {
    await this.nativeDelete({ user: userId });
  }

  async addOrIncrement(userId: string, productSizeId: string): Promise<void> {
    await this.createQueryBuilder()
      .insert({
        id: uuidv7(),
        user: userId,
        productSize: productSizeId,
        quantity: 1,
        createdAt: new Date(),
      })
      .onConflict(["user", "productSize"])
      .merge({
        quantity: raw(
          `least(cart_items.quantity + 1, ${CART_ITEM_MAX_QUANTITY})`,
        ),
      })
      .execute();
  }
}
