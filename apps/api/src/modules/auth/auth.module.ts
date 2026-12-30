import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule, type JwtModuleOptions } from "@nestjs/jwt";

import type { EnvironmentVariables } from "@/config/env.validation.js";
import { UsersModule } from "@/modules/users/users.module.js";

import { AuthCookies } from "./auth-cookies.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { AuthGuard } from "./guards/auth.guard.js";
import { PasswordService } from "./password/password.service.js";
import { AuthSession } from "./sessions/auth-session.entity.js";
import { AuthSessionService } from "./sessions/auth-session.service.js";

@Module({
  imports: [
    UsersModule,
    MikroOrmModule.forFeature([AuthSession]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (
        config: ConfigService<EnvironmentVariables, true>,
      ): JwtModuleOptions => ({
        secret: config.get("JWT_SECRET", { infer: true }),
        signOptions: {
          algorithm: "HS256",
          expiresIn: config.get("JWT_ACCESS_TTL_MINUTES", { infer: true }) * 60,
        },
        verifyOptions: { algorithms: ["HS256"] },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    AuthSessionService,
    AuthCookies,
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}
