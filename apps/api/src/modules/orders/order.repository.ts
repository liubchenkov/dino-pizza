import type { Loaded } from "@mikro-orm/core";

import { BaseRepository } from "@/database/base.repository.js";

import type { Order } from "./entities/order.entity.js";

export type OrderWithItems = Loaded<Order, "items">;

export class OrderRepository extends BaseRepository<Order> {
  findOneByIdAndUser(id: string, userId: string): Promise<Order | null> {
    return this.findOne({ id, user: userId });
  }

  findOneWithItemsByIdAndUser(
    id: string,
    userId: string,
  ): Promise<OrderWithItems | null> {
    return this.findOne(
      { id, user: userId },
      { populate: ["items"], orderBy: { items: { id: "asc" } } },
    );
  }
}
