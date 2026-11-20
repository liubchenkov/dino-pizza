import { BaseRepository } from "@/database/base.repository.js";

import type { Product } from "./entities/product.entity.js";

export class ProductRepository extends BaseRepository<Product> {
  /**
   * Products that can be ordered: a product without sizes has no price.
   * Ordered by id: UUIDv7 grows with creation time, so this is the order
   * the products were added in.
   */
  findAllWithPrice(): Promise<Product[]> {
    return this.find({ priceFrom: { $ne: null } }, { orderBy: { id: "asc" } });
  }
}
