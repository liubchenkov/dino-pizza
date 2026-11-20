import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Ip,
  Post,
  Res,
} from "@nestjs/common";
import type { Response } from "express";

import { CurrentSessionId } from "@/common/decorators/current-session-id.decorator.js";
import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";
import { Public } from "@/common/decorators/public.decorator.js";

import { AuthService } from "./auth.service.js";
import type { SessionMeta } from "./auth.types.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { SessionCookie } from "./session-cookie.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookie: SessionCookie,
  ) {}

  @Public()
  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post("login")
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Headers("user-agent") userAgent: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const meta: SessionMeta = { ip, userAgent: userAgent ?? null };

    const { user, token } = await this.authService.login(dto, meta);

    this.cookie.set(res, token);

    return user;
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

    this.cookie.clear(res);
  }
}
