import { EntityRepository } from "@mikro-orm/postgresql";

import type { Product } from "./entities/product.entity.js";

export class ProductRepository extends EntityRepository<Product> {
  findAllAvailable(): Promise<Product[]> {
    return this.find({ priceFrom: { $ne: null } }, { orderBy: { id: "asc" } });
  }

  findById(id: string): Promise<Product | null> {
    return this.findOne({ id });
  }
}
