import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Ip,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import type { Request, Response } from "express";

import { CurrentSessionId } from "@/common/decorators/current-session-id.decorator.js";
import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";
import { Public } from "@/common/decorators/public.decorator.js";

import { AuthCookies } from "./auth-cookies.js";
import { REFRESH_COOKIE_NAME } from "./auth.constants.js";
import { AuthService } from "./auth.service.js";
import type { SessionMeta } from "./auth.types.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookies: AuthCookies,
  ) {}

  @Public()
  @Post("register")
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post("login")
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Headers("user-agent") userAgent: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const meta: SessionMeta = { ip, userAgent: userAgent ?? null };

    const { user, tokens } = await this.authService.login(dto, meta);

    this.cookies.set(res, tokens);

    return user;
  }

  @Public()
  @Post("refresh")
  @HttpCode(204)
  async refresh(
    @Req() req: Request,
    @Ip() ip: string,
    @Headers("user-agent") userAgent: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken: unknown = req.cookies[REFRESH_COOKIE_NAME];
    const meta: SessionMeta = { ip, userAgent: userAgent ?? null };

    const tokens =
      typeof refreshToken === "string"
        ? await this.authService.refresh(refreshToken, meta)
        : null;

    if (!tokens) {
      this.cookies.clear(res);
      throw new UnauthorizedException("Session expired");
    }

    this.cookies.set(res, tokens);
  }

  @Get("me")
  me(@CurrentUserId() userId: string) {
    return this.authService.me(userId);
  }

  @Post("logout")
  @HttpCode(204)
  async logout(
    @CurrentSessionId() sessionId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logout(sessionId);

    this.cookies.clear(res);
  }
}
