import { type Loaded, LockMode } from "@mikro-orm/core";
import { EntityRepository } from "@mikro-orm/postgresql";

import type { Order } from "./entities/order.entity.js";
import { ORDER_UNPAID_STATUSES } from "./orders.constants.js";
import type { OrderDeliveryTransition } from "./orders.types.js";

export type OrderWithItems = Loaded<Order, "items.variant.product">;

export class OrderRepository extends EntityRepository<Order> {
  findByIdForUser(id: string, userId: string): Promise<Order | null> {
    return this.findOne({ id, user: userId });
  }

  findForCancellation(id: string, userId: string): Promise<Order | null> {
    return this.findOne(
      { id, user: userId },
      {
        lockMode: LockMode.PESSIMISTIC_WRITE,
        refresh: true,
      },
    );
  }

  findDetailsForUser(
    id: string,
    userId: string,
  ): Promise<OrderWithItems | null> {
    return this.findOne(
      { id, user: userId },
      {
        populate: ["items.variant.product"],
        orderBy: { items: { id: "asc" } },
      },
    );
  }

  findAllForUser(userId: string): Promise<OrderWithItems[]> {
    return this.find(
      { user: userId },
      {
        populate: ["items.variant.product"],
        orderBy: { createdAt: "desc", items: { id: "asc" } },
      },
    );
  }

  async advanceDelivery(
    id: string,
    { from, to }: OrderDeliveryTransition,
  ): Promise<boolean> {
    const updated = await this.nativeUpdate(
      { id, status: from },
      { status: to },
    );
    return updated === 1;
  }

  async confirmPayment(paymentIntentId: string): Promise<Order | null> {
    const updatedCount = await this.nativeUpdate(
      {
        stripePaymentIntentId: paymentIntentId,
        status: { $in: ORDER_UNPAID_STATUSES },
      },
      { status: "preparing", paidAt: new Date() },
    );
    if (updatedCount === 0) {
      return null;
    }

    return this.findOneOrFail({ stripePaymentIntentId: paymentIntentId });
  }

  async markPaymentFailed(paymentIntentId: string): Promise<void> {
    await this.nativeUpdate(
      {
        stripePaymentIntentId: paymentIntentId,
        status: { $in: ORDER_UNPAID_STATUSES },
      },
      { status: "payment_failed" },
    );
  }
}
