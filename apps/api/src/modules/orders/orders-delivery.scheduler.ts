import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";

import { OrdersService } from "./orders.service.js";

@Injectable()
export class OrdersDeliveryScheduler {
  constructor(private readonly ordersService: OrdersService) {}

  @Cron(CronExpression.EVERY_MINUTE, {
    name: "advance-deliveries",
    waitForCompletion: true,
  })
  async advanceDeliveries(): Promise<void> {
    await this.ordersService.advanceDeliveries();
  }
}
