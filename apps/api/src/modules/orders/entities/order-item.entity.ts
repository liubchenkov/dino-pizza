import { OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Check,
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { ProductVariant } from "@/modules/products/entities/product-variant.entity.js";

import { Order } from "./order.entity.js";

@Check({ expression: "quantity > 0" })
@Entity({ tableName: "order_items" })
export class OrderItem {
  [OptionalProps]?: "id" | "crust" | "cartItemId";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @Property({ type: "uuid", nullable: true })
  cartItemId: string | null = null;

  @ManyToOne(() => Order, { ref: true, index: true, deleteRule: "cascade" })
  order: Ref<Order>;

  @ManyToOne(() => ProductVariant, {
    ref: true,
    nullable: true,
    deleteRule: "set null",
  })
  variant: Ref<ProductVariant> | null = null;

  @Property({ type: "string" })
  name: string;

  @Property({ type: "string" })
  size: string;

  @Property({ type: "string", nullable: true })
  crust: string | null = null;

  @Property({ type: "integer" })
  unitPrice: number;

  @Property({ type: "integer" })
  quantity: number;
}
