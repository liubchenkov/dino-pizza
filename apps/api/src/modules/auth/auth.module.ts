import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";

import {
  AuthStrategyKind,
  type EnvironmentVariables,
} from "@/config/env.validation.js";
import { UsersModule } from "@/modules/users/users.module.js";

import { AUTH_STRATEGY_TOKEN, type AuthStrategy } from "./auth-strategy.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { AuthGuard } from "./guards/auth.guard.js";
import { PasswordService } from "./password/password.service.js";
import { SessionCookie } from "./session-cookie.js";
import { AuthSession } from "./sessions/auth-session.entity.js";
import { SessionStrategy } from "./sessions/session.strategy.js";

@Module({
  imports: [UsersModule, MikroOrmModule.forFeature([AuthSession])],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    SessionStrategy,
    SessionCookie,
    // Global guard: runs before every route in the app.
    // Routes opt out with @Public().
    { provide: APP_GUARD, useClass: AuthGuard },
    {
      provide: AUTH_STRATEGY_TOKEN,
      inject: [ConfigService, SessionStrategy],
      useFactory: (
        config: ConfigService<EnvironmentVariables, true>,
        session: SessionStrategy,
      ): AuthStrategy => {
        switch (config.get("AUTH_STRATEGY", { infer: true })) {
          case AuthStrategyKind.Session:
            return session;
          case AuthStrategyKind.Jwt:
            throw new Error("JWT strategy is not implemented yet");
        }
      },
    },
  ],
})
export class AuthModule {}
