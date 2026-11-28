import { type Loaded, raw } from "@mikro-orm/core";
import { v7 as uuidv7 } from "uuid";

import { BaseRepository } from "@/database/base.repository.js";

import type { CartItem } from "./cart-item.entity.js";
import { CART_ITEM_MAX_QUANTITY } from "./cart.constants.js";

export type CartItemWithProduct = Loaded<CartItem, "productSize.product">;

export class CartItemRepository extends BaseRepository<CartItem> {
  /** The user's cart with what the response needs: size price, product name and image. */
  findByUser(userId: string): Promise<CartItemWithProduct[]> {
    return this.find(
      { user: userId },
      {
        populate: ["productSize.product"],
        orderBy: { createdAt: "asc", id: "asc" },
      },
    );
  }

  /** Scoped by user: someone else's item is "not found", not "forbidden". */
  findOneByIdAndUser(id: string, userId: string): Promise<CartItem | null> {
    return this.findOne({ id, user: userId });
  }

  /**
   * One atomic INSERT ... ON CONFLICT: two parallel "+" clicks both count.
   * Find + increment + flush would lose one of them (or hit the unique index).
   */
  async addOrIncrement(userId: string, productSizeId: string): Promise<void> {
    await this.createQueryBuilder()
      // A query builder skips entity initializers, so every column is set here.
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
