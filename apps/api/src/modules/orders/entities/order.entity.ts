import type { OrderStatus } from "@khrumko-pizza/types";
import {
  Collection,
  EntityRepositoryType,
  OptionalProps,
  type Ref,
} from "@mikro-orm/core";
import {
  Embedded,
  Entity,
  Enum,
  ManyToOne,
  OneToMany,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { User } from "@/modules/users/user.entity.js";

import { OrderRepository } from "../order.repository.js";
import { ORDER_STATUSES } from "../orders.constants.js";
import { DeliveryAddress } from "./delivery-address.embeddable.js";
import { OrderItem } from "./order-item.entity.js";

// Imports OrderItem and is imported by it: MikroORM 7 takes no entity names
// as strings. Safe because both sides read the class only inside `() =>`;
// .madgerc excludes order-item.entity.ts for this cycle.
@Entity({ tableName: "orders", repository: () => OrderRepository })
export class Order {
  [EntityRepositoryType]?: OrderRepository;
  [OptionalProps]?: "id" | "status" | "createdAt";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @ManyToOne(() => User, { ref: true, index: true })
  user: Ref<User>;

  @Enum({ items: ORDER_STATUSES })
  status: OrderStatus = "pending_payment";

  /** In grosze. */
  @Property({ type: "integer" })
  totalPrice: number;

  @Property({ type: "string" })
  phone: string;

  @Embedded(() => DeliveryAddress)
  address: DeliveryAddress;

  @OneToMany(() => OrderItem, (item) => item.order, { orphanRemoval: true })
  items = new Collection<OrderItem>(this);

  @Property({ type: "datetime" })
  createdAt: Date = new Date();
}
