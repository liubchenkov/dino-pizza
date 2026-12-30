import { EntityRepository } from "@mikro-orm/postgresql";

import type { PaymentCustomer } from "./payment-customer.entity.js";

export class PaymentCustomerRepository extends EntityRepository<PaymentCustomer> {
  findByUserId(userId: string): Promise<PaymentCustomer | null> {
    return this.findOne({ user: userId });
  }

  findByUserIdOrFail(userId: string): Promise<PaymentCustomer> {
    return this.findOneOrFail({ user: userId });
  }

  async insertIfNotExists(
    userId: string,
    stripeCustomerId: string,
  ): Promise<void> {
    await this.createQueryBuilder()
      .insert({ user: userId, stripeCustomerId, createdAt: new Date() })
      .onConflict("user")
      .ignore()
      .execute();
  }
}
