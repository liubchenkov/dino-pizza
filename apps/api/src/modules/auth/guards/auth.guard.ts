import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request, Response } from "express";

import { IS_PUBLIC_KEY } from "@/common/decorators/public.decorator.js";

import { AUTH_STRATEGY_TOKEN, type AuthStrategy } from "../auth-strategy.js";
import { SESSION_COOKIE_NAME } from "../auth.constants.js";
import { SessionCookie } from "../session-cookie.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH_STRATEGY_TOKEN)
    private readonly strategy: AuthStrategy,
    private readonly cookie: SessionCookie,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();

    const token: unknown = request.cookies[SESSION_COOKIE_NAME];

    if (typeof token !== "string") {
      throw new UnauthorizedException("Authentication required");
    }

    const result = await this.strategy.authenticate(token);

    if (!result) {
      throw new UnauthorizedException("Authentication required");
    }

    request.auth = result.context;

    // Сессия продлена в базе — переставляем cookie, чтобы активный
    // пользователь не упёрся в её 400-дневный срок.
    if (result.renewedExpiresAt) {
      const response = context.switchToHttp().getResponse<Response>();
      this.cookie.set(response, token);
    }

    return true;
  }
}
