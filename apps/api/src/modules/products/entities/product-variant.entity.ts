import { EntityRepositoryType, OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
  Unique,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { ProductVariantRepository } from "../product-variant.repository.js";
import { Product } from "./product.entity.js";

@Unique({
  name: "product_variants_product_id_size_crust_unique",
  expression:
    "create unique index product_variants_product_id_size_crust_unique on product_variants (product_id, size, crust) nulls not distinct",
})
@Entity({
  tableName: "product_variants",
  repository: () => ProductVariantRepository,
})
export class ProductVariant {
  [EntityRepositoryType]?: ProductVariantRepository;
  [OptionalProps]?: "id" | "crust" | "protein" | "totalFat";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @ManyToOne(() => Product, { ref: true, index: true, deleteRule: "cascade" })
  product: Ref<Product>;

  @Property({ type: "string" })
  size: string;

  @Property({ type: "string", nullable: true })
  crust: string | null = null;

  @Property({ type: "integer" })
  price: number;

  @Property({ type: "double" })
  volume: number;

  @Property({ type: "string" })
  img: string;

  @Property({ type: "integer" })
  weight: number;

  @Property({ type: "double" })
  calories: number;

  @Property({ type: "double", nullable: true })
  protein: number | null = null;

  @Property({ type: "double", nullable: true })
  totalFat: number | null = null;

  @Property({ type: "double" })
  carbohydrates: number;
}
