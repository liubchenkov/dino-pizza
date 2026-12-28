import { type Loaded, LockMode } from "@mikro-orm/core";

import { BaseRepository } from "@/database/base.repository.js";

import type { Order } from "./entities/order.entity.js";

export type OrderWithItems = Loaded<Order, "items.variant.product">;

export class OrderRepository extends BaseRepository<Order> {
  findOneByIdAndUser(id: string, userId: string): Promise<Order | null> {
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

  findOneWithItemsByIdAndUser(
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

  findAllWithItemsByUser(userId: string): Promise<OrderWithItems[]> {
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
    next: "delivering" | "delivered",
  ): Promise<boolean> {
    const current = next === "delivering" ? "preparing" : "delivering";
    const updated = await this.nativeUpdate(
      { id, status: current },
      { status: next },
    );
    return updated === 1;
  }

  async markPaid(paymentIntentId: string): Promise<string | null> {
    const updatedCount = await this.nativeUpdate(
      {
        stripePaymentIntentId: paymentIntentId,
        status: { $in: ["pending_payment", "payment_failed"] },
      },
      { status: "preparing", paidAt: new Date() },
    );
    if (updatedCount === 0) {
      return null;
    }

    const order = await this.findOneOrFail({
      stripePaymentIntentId: paymentIntentId,
    });
    return order.user.id;
  }

  async markFailed(paymentIntentId: string): Promise<void> {
    await this.nativeUpdate(
      {
        stripePaymentIntentId: paymentIntentId,
        status: { $in: ["pending_payment", "payment_failed"] },
      },
      { status: "payment_failed" },
    );
  }
}
