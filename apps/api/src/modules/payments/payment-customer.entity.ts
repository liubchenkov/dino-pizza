import {
  EntityRepositoryType,
  OptionalProps,
  PrimaryKeyProp,
  type Ref,
} from "@mikro-orm/core";
import { Entity, OneToOne, Property } from "@mikro-orm/decorators/legacy";

import { User } from "@/modules/users/user.entity.js";

import { PaymentCustomerRepository } from "./payment-customer.repository.js";

@Entity({
  tableName: "payment_customers",
  repository: () => PaymentCustomerRepository,
})
export class PaymentCustomer {
  [EntityRepositoryType]?: PaymentCustomerRepository;
  [PrimaryKeyProp]?: "user";
  [OptionalProps]?: "createdAt";

  @OneToOne(() => User, { primary: true, ref: true, deleteRule: "cascade" })
  user: Ref<User>;

  @Property({ type: "string", unique: true })
  stripeCustomerId: string;

  @Property({ type: "datetime" })
  createdAt: Date = new Date();
}
