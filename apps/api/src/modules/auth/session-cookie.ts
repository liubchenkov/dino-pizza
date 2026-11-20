import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { CookieOptions, Response } from "express";

import { type EnvironmentVariables, NodeEnv } from "@/config/env.validation.js";

import { SESSION_COOKIE_NAME } from "./auth.constants.js";

// Срок cookie намеренно не совпадает со сроком сессии: 400 дней — максимум,
// который хранят браузеры. Действительна ли сессия, решает только
// auth_sessions.expiresAt в базе (он скользящий). Так продление не зависит
// от того, дошёл ли Set-Cookie до браузера: запрос к API может сделать
// сервер Next (SSR), и тогда обновлённая cookie до браузера не доходит.
const COOKIE_MAX_AGE_MS = 400 * 24 * 60 * 60 * 1000;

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

  set(res: Response, token: string) {
    res.cookie(SESSION_COOKIE_NAME, token, {
      ...this.options,
      maxAge: COOKIE_MAX_AGE_MS,
    });
  }

  clear(res: Response) {
    res.clearCookie(SESSION_COOKIE_NAME, this.options);
  }
}
