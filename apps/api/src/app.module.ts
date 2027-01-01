import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { TerminusModule } from "@nestjs/terminus";
import { ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";

import {
  type EnvironmentVariables,
  NodeEnv,
  validateEnv,
} from "@/config/env.validation.js";
import { createLoggerParams } from "@/config/logger.config.js";
import { DatabaseHealthIndicator } from "@/database/database.health.js";
import { DatabaseModule } from "@/database/database.module.js";
import { AuthModule } from "@/modules/auth/auth.module.js";
import { CartModule } from "@/modules/cart/cart.module.js";
import { GeocodingModule } from "@/modules/geocoding/geocoding.module.js";
import { OrdersModule } from "@/modules/orders/orders.module.js";
import { PaymentsModule } from "@/modules/payments/payments.module.js";
import { ProductsModule } from "@/modules/products/products.module.js";
import { UsersModule } from "@/modules/users/users.module.js";

import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createLoggerParams,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        throttlers: [{ ttl: 60_000, limit: 30 }],
        errorMessage: "Too many requests, try again later",
        skipIf: () => config.get("NODE_ENV", { infer: true }) === NodeEnv.Test,
      }),
    }),
    ScheduleModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        cronJobs: config.get("NODE_ENV", { infer: true }) !== NodeEnv.Test,
      }),
    }),
    DatabaseModule,
    TerminusModule,
    UsersModule,
    AuthModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    GeocodingModule,
  ],
  controllers: [AppController],
  providers: [AppService, DatabaseHealthIndicator],
})
export class AppModule {}
