import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";

import { CartModule } from "@/modules/cart/cart.module.js";
import { PaymentsModule } from "@/modules/payments/payments.module.js";

import { Order } from "./entities/order.entity.js";
import { OrdersDeliveryScheduler } from "./orders-delivery.scheduler.js";
import { OrdersController } from "./orders.controller.js";
import { OrdersService } from "./orders.service.js";
import { PaymentWebhookController } from "./payment-webhook.controller.js";

@Module({
  imports: [MikroOrmModule.forFeature([Order]), CartModule, PaymentsModule],
  controllers: [OrdersController, PaymentWebhookController],
  providers: [OrdersService, OrdersDeliveryScheduler],
})
export class OrdersModule {}
