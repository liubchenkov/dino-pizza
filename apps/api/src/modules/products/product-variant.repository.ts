import type { Loaded } from "@mikro-orm/core";
import { EntityRepository } from "@mikro-orm/postgresql";

import type { ProductVariant } from "./entities/product-variant.entity.js";

export type ProductVariantOption = Loaded<
  ProductVariant,
  never,
  "id" | "size" | "crust" | "price" | "img"
>;

export class ProductVariantRepository extends EntityRepository<ProductVariant> {
  findByProductId(productId: string): Promise<ProductVariantOption[]> {
    return this.find(
      { product: productId },
      {
        fields: ["id", "size", "crust", "price", "img"],
        orderBy: { price: "asc", id: "asc" },
      },
    );
  }

  async variantExists(id: string): Promise<boolean> {
    return (await this.count({ id })) > 0;
  }
}
