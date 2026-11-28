import { OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Check,
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { ProductSize } from "@/modules/products/entities/product-size.entity.js";

import { Order } from "./order.entity.js";

@Check({ expression: "quantity > 0" })
@Entity({ tableName: "order_items" })
export class OrderItem {
  [OptionalProps]?: "id";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @ManyToOne(() => Order, { ref: true, index: true, deleteRule: "cascade" })
  order: Ref<Order>;

  // Deleting a product must not delete order history: the link is dropped,
  // the snapshot below still says what was ordered.
  @ManyToOne(() => ProductSize, {
    ref: true,
    nullable: true,
    deleteRule: "set null",
  })
  productSize: Ref<ProductSize> | null = null;

  @Property({ type: "string" })
  name: string;

  /** Size code, e.g. "small". */
  @Property({ type: "string" })
  size: string;

  /** In grosze. */
  @Property({ type: "integer" })
  unitPrice: number;

  @Property({ type: "integer" })
  quantity: number;
}
