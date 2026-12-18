import { OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
  Unique,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { Product } from "./product.entity.js";

@Unique({
  name: "product_variants_product_id_size_crust_unique",
  expression:
    "create unique index product_variants_product_id_size_crust_unique on product_variants (product_id, size, crust) nulls not distinct",
})
@Entity({ tableName: "product_variants" })
export class ProductVariant {
  [OptionalProps]?: "id" | "crust";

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
}
