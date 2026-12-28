import { BaseRepository } from "@/database/base.repository.js";

import type { Product } from "./entities/product.entity.js";
import type { ProductVariantRow } from "./products.types.js";

export class ProductRepository extends BaseRepository<Product> {
  findAllWithPrice(): Promise<Product[]> {
    return this.find({ priceFrom: { $ne: null } }, { orderBy: { id: "asc" } });
  }

  findOneById(id: string): Promise<Product | null> {
    return this.findOne({ id });
  }

  findVariantsByProductId(productId: string): Promise<ProductVariantRow[]> {
    return this.getEntityManager()
      .getConnection()
      .execute<ProductVariantRow[]>(
        "select id, size, crust, price, img from product_variants where product_id = ? order by price asc, id asc",
        [productId],
      );
  }

  async existsVariantById(id: string): Promise<boolean> {
    const rows = await this.getEntityManager()
      .getConnection()
      .execute<{ exists: boolean }[]>(
        "select exists (select 1 from product_variants where id = ?) as exists",
        [id],
      );

    return rows[0]?.exists ?? false;
  }
}
