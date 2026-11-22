import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";

import { IS_PUBLIC_KEY } from "@/common/decorators/public.decorator.js";

import { SESSION_COOKIE_NAME } from "../auth.constants.js";
import { JwtStrategy } from "../jwt/jwt.strategy.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtStrategy: JwtStrategy,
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

    const auth = await this.jwtStrategy.authenticate(token);

    if (!auth) {
      throw new UnauthorizedException("Authentication required");
    }

    request.auth = auth;

    return true;
  }
}
