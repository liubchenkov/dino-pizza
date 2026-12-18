import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";

import { validateEnv } from "@/config/env.validation.js";
import { createLoggerParams } from "@/config/logger.config.js";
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
    DatabaseModule,
    UsersModule,
    AuthModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    GeocodingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
