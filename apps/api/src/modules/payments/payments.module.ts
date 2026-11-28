import { Module } from "@nestjs/common";

import { stripeClientProvider } from "./stripe.client.js";

@Module({
  providers: [stripeClientProvider],
})
export class PaymentsModule {}
