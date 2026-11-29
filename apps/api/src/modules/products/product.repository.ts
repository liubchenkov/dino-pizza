import { BaseRepository } from "@/database/base.repository.js";

import type { Product } from "./entities/product.entity.js";

export class ProductRepository extends BaseRepository<Product> {
  findAllWithPrice(): Promise<Product[]> {
    return this.find({ priceFrom: { $ne: null } }, { orderBy: { id: "asc" } });
  }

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
