import { EntityRepositoryType, OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Check,
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
  Unique,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { ProductSize } from "@/modules/products/entities/product-size.entity.js";
import { User } from "@/modules/users/user.entity.js";

import { CartItemRepository } from "./cart-item.repository.js";
import { CART_ITEM_MAX_QUANTITY } from "./cart.constants.js";

// One row per user and size: adding the same pizza again raises quantity
// (the target of ON CONFLICT in CartItemRepository.addOrIncrement).
@Unique({ properties: ["user", "productSize"] })
@Check({ expression: `quantity between 1 and ${CART_ITEM_MAX_QUANTITY}` })
@Entity({ tableName: "cart_items", repository: () => CartItemRepository })
export class CartItem {
  [EntityRepositoryType]?: CartItemRepository;
  [OptionalProps]?: "id" | "quantity" | "createdAt";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  // No own index: the unique (user, productSize) index starts with user_id.
  @ManyToOne(() => User, { ref: true, deleteRule: "cascade" })
  user: Ref<User>;

  @ManyToOne(() => ProductSize, { ref: true, deleteRule: "cascade" })
  productSize: Ref<ProductSize>;

  @Property({ type: "integer" })
  quantity: number = 1;

  @Property({ type: "datetime" })
  createdAt: Date = new Date();
}
