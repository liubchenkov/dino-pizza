import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";

import { PaymentCustomer } from "./payment-customer.entity.js";
import { PaymentsController } from "./payments.controller.js";
import { PaymentsService } from "./payments.service.js";
import { stripeClientProvider } from "./stripe.client.js";

@Module({
  imports: [MikroOrmModule.forFeature([PaymentCustomer])],
  controllers: [PaymentsController],
  providers: [stripeClientProvider, PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
