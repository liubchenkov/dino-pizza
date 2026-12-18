import { EntityRepositoryType, OptionalProps } from "@mikro-orm/core";
import {
  Entity,
  Formula,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { ProductRepository } from "../product.repository.js";

@Entity({ tableName: "products", repository: () => ProductRepository })
export class Product {
  [EntityRepositoryType]?: ProductRepository;
  [OptionalProps]?:
    | "id"
    | "allergens"
    | "isVegetarian"
    | "isGlutenFree"
    | "isNovelty"
    | "isHit"
    | "priceFrom";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @Property({ type: "string", index: true })
  category: string;

  @Property({ type: "string" })
  name: string;

  @Property({ type: "text" })
  description: string;

  @Property({ type: "string" })
  img: string;

  @Property({ type: "integer" })
  calories: number;

  @Property({ type: "string" })
  protein: string;

  @Property({ type: "string" })
  totalFat: string;

  @Property({ type: "string" })
  carbohydrates: string;

  @Property({ type: "string" })
  sodium: string;

  @Property({ type: "string[]" })
  allergens: string[] = [];

  @Property({ type: "boolean" })
  isVegetarian: boolean = false;

  @Property({ type: "boolean" })
  isGlutenFree: boolean = false;

  @Property({ type: "boolean" })
  isNovelty: boolean = false;

  @Property({ type: "boolean" })
  isHit: boolean = false;

  /**
   * The lowest variant price, in minor units; `null` when the product has no
   * variants. Not a column: a subquery computed on every SELECT, so it never
   * goes stale and needs no migration. A SQL formula instead of a
   * `@OneToMany` collection: that would import `ProductVariant` here and make
   * an import cycle with `product-variant.entity.ts`.
   */
  @Formula(
    (columns) =>
      `(select min(pv.price) from product_variants pv where pv.product_id = ${columns.id})`,
    { type: "integer", nullable: true },
  )
  priceFrom: number | null = null;
}
