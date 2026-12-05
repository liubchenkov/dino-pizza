import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { validateEnv } from "@/config/env.validation.js";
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
