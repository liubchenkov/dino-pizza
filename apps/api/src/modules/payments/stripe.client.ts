import type { FactoryProvider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";

import type { EnvironmentVariables } from "@/config/env.validation.js";

export const stripeClientProvider: FactoryProvider<Stripe> = {
  provide: Stripe,
  inject: [ConfigService],
  useFactory: (config: ConfigService<EnvironmentVariables, true>) =>
    new Stripe(config.get("STRIPE_SECRET_KEY", { infer: true }), {
      apiVersion: "2026-11-18.endive",
    }),
};
