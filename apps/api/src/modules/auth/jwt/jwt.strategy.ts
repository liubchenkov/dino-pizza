import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JsonWebTokenError, JwtService } from "@nestjs/jwt";
import { v7 as uuidv7 } from "uuid";

import type { AuthContext } from "@/common/auth-context.js";
import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { IssuedTokens, SessionMeta, SessionToken } from "../auth.types.js";
import type { AuthSession } from "../sessions/auth-session.entity.js";
import { AuthSessionRepository } from "../sessions/auth-session.repository.js";
import {
  type AccessTokenPayload,
  generateRefreshToken,
  hashToken,
  isAccessTokenPayload,
} from "./jwt.helpers.js";

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const REUSE_GRACE_MS = 10 * 1000;

@Injectable()
export class JwtStrategy {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
    private readonly sessions: AuthSessionRepository,
  ) {}

  async createSession(
    userId: string,
    meta: SessionMeta,
  ): Promise<IssuedTokens> {
    const now = Date.now();

    const session = this.sessions.create({
      user: userId,
      ...meta,
      expiresAt: this.refreshExpiry(now),
    });

    return this.issueTokens(session, now);
  }

  async authenticate(token: string): Promise<AuthContext | null> {
    let payload: unknown;

    try {
      payload = await this.jwt.verifyAsync<object>(token);
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        return null;
      }
      throw error;
    }

    if (!isAccessTokenPayload(payload)) {
      return null;
    }

    return { userId: payload.sub, sessionId: payload.sid };
  }

  async refresh(
    token: string,
    meta: SessionMeta,
  ): Promise<IssuedTokens | null> {
    const now = Date.now();
    const tokenHash = hashToken(token);
    const refreshToken = await this.sessions.findRefreshTokenByHash(tokenHash);

    if (!refreshToken) {
      return null;
    }

    const session = refreshToken.session.getEntity();

    if (
      session.revokedAt ||
      session.expiresAt.getTime() <= now ||
      refreshToken.expiresAt.getTime() <= now
    ) {
      return null;
    }

    const isFirstUse = await this.sessions.markRefreshTokenUsed(
      refreshToken.id,
    );

    if (!isFirstUse) {
      const usedAt = refreshToken.usedAt?.getTime() ?? now;

      if (now - usedAt < REUSE_GRACE_MS) {
        return null;
      }

      await this.revokeSession(session, now);
      this.logger.warn(
        `Refresh token reuse detected, session ${session.id} revoked`,
      );

      return null;
    }

    session.lastUsedAt = new Date(now);
    session.expiresAt = this.refreshExpiry(now);
    session.ip = meta.ip;
    session.userAgent = meta.userAgent;

    return this.issueTokens(session, now);
  }

  async revoke(sessionId: string): Promise<void> {
    const now = Date.now();
    const session = await this.sessions.findOne({ id: sessionId });

    if (!session || session.revokedAt) return;

    await this.revokeSession(session, now);
  }

  private async issueTokens(
    session: AuthSession,
    now: number,
  ): Promise<IssuedTokens> {
    const refresh = this.issueRefreshToken(session, now);

    await this.sessions.flush();

    const access = await this.issueAccessToken(
      session.user.id,
      session.id,
      now,
    );

    return { access, refresh };
  }

  private async revokeSession(
    session: AuthSession,
    now: number,
  ): Promise<void> {
    session.revokedAt = new Date(now);
    await this.sessions.flush();
  }

  private async issueAccessToken(
    userId: string,
    sessionId: string,
    now: number,
  ): Promise<SessionToken> {
    const payload: AccessTokenPayload = {
      sub: userId,
      sid: sessionId,
      jti: uuidv7(),
    };
    const token = await this.jwt.signAsync<AccessTokenPayload>(payload);

    return { token, expiresAt: this.accessExpiry(now) };
  }

  private issueRefreshToken(session: AuthSession, now: number): SessionToken {
    const token = generateRefreshToken();
    const expiresAt = this.refreshExpiry(now);

    this.sessions.createRefreshToken({
      session,
      tokenHash: hashToken(token),
      expiresAt,
    });

    return { token, expiresAt };
  }

  private accessExpiry(from: number): Date {
    const ttlMinutes = this.config.get("JWT_ACCESS_TTL_MINUTES", {
      infer: true,
    });
    return new Date(from + ttlMinutes * MINUTE_MS);
  }

  private refreshExpiry(from: number): Date {
    const ttlDays = this.config.get("REFRESH_TTL_DAYS", { infer: true });
    return new Date(from + ttlDays * DAY_MS);
  }
}
