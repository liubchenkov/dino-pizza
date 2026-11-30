import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";

import { PaymentCustomer } from "./payment-customer.entity.js";
import { PaymentsService } from "./payments.service.js";
import { stripeClientProvider } from "./stripe.client.js";

@Module({
  imports: [MikroOrmModule.forFeature([PaymentCustomer])],
  providers: [stripeClientProvider, PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
