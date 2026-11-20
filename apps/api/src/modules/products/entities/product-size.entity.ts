import { OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { Product } from "./product.entity.js";

@Entity({ tableName: "product_sizes" })
export class ProductSize {
  [OptionalProps]?: "id";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @ManyToOne(() => Product, { ref: true, index: true, deleteRule: "cascade" })
  product: Ref<Product>;

  /** e.g. "small". */
  @Property({ type: "string" })
  type: string;

  /** In rubles. */
  @Property({ type: "integer" })
  price: number;

  /** e.g. 0.4 (liters for drinks). */
  @Property({ type: "double" })
  volume: number;
}
