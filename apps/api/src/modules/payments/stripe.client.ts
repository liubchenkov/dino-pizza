import type { FactoryProvider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";

import type { EnvironmentVariables } from "@/config/env.validation.js";

// The Stripe class is the DI token: inject it as `private readonly stripe: Stripe`.
export const stripeClientProvider: FactoryProvider<Stripe> = {
  provide: Stripe,
  inject: [ConfigService],
  useFactory: (config: ConfigService<EnvironmentVariables, true>) =>
    new Stripe(config.get("STRIPE_SECRET_KEY", { infer: true }), {
      // Pinned: an SDK upgrade with a new API version fails to compile here
      // instead of silently changing response shapes.
      apiVersion: "2026-11-18.endive",
    }),
};
