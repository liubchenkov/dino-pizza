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

  /**
   * Raw SQL: MikroORM 7 takes no entity names as strings, and a value import
   * of ProductSize here would close the cycle size → product → repository.
   */
  async findCheapestSizeId(productId: string): Promise<string | null> {
    const rows = await this.getEntityManager()
      .getConnection()
      .execute<{ id: string }[]>(
        "select id from product_sizes where product_id = ? order by price asc, id asc limit 1",
        [productId],
      );

    return rows[0]?.id ?? null;
  }
}
