import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { CookieOptions, Response } from "express";

import { type EnvironmentVariables, NodeEnv } from "@/config/env.validation.js";

import { REFRESH_COOKIE_NAME, SESSION_COOKIE_NAME } from "./auth.constants.js";
import type { IssuedTokens } from "./auth.types.js";

@Injectable()
export class SessionCookie {
  private readonly options: CookieOptions;

  constructor(config: ConfigService<EnvironmentVariables, true>) {
    this.options = {
      httpOnly: true,
      sameSite: "lax",
      secure: config.get("NODE_ENV", { infer: true }) === NodeEnv.Production,
      path: "/",
    };
  }

  set(res: Response, tokens: IssuedTokens) {
    res.cookie(SESSION_COOKIE_NAME, tokens.access.token, {
      ...this.options,
      expires: tokens.access.expiresAt,
    });
    res.cookie(REFRESH_COOKIE_NAME, tokens.refresh.token, {
      ...this.options,
      expires: tokens.refresh.expiresAt,
    });
  }

  clear(res: Response) {
    res.clearCookie(SESSION_COOKIE_NAME, this.options);
    res.clearCookie(REFRESH_COOKIE_NAME, this.options);
  }
}
