import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JsonWebTokenError, JwtService } from "@nestjs/jwt";

import type { AuthContext } from "@/common/auth-context.js";
import type { EnvironmentVariables } from "@/config/env.validation.js";

import type {
  IssuedTokens,
  RefreshedTokens,
  SessionMeta,
  SessionToken,
} from "../auth.types.js";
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
    const refresh = this.newRefreshToken(now);

    const session = this.sessions.create({
      user: userId,
      ...meta,
      refreshTokenHash: hashToken(refresh.token),
      expiresAt: refresh.expiresAt,
    });
    await this.sessions.flush();

    return { access: await this.issueAccessToken(session, now), refresh };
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
  ): Promise<RefreshedTokens | null> {
    const now = Date.now();
    const tokenHash = hashToken(token);
    const session = await this.sessions.findByRefreshTokenHash(tokenHash);

    if (!session || session.revokedAt || session.expiresAt.getTime() <= now) {
      return null;
    }

    if (session.refreshTokenHash === tokenHash) {
      const refresh = this.newRefreshToken(now);
      const isRotated = await this.sessions.rotateRefreshToken(
        session.id,
        tokenHash,
        {
          ...meta,
          refreshTokenHash: hashToken(refresh.token),
          rotatedAt: new Date(now),
          expiresAt: refresh.expiresAt,
        },
      );

      return {
        access: await this.issueAccessToken(session, now),
        // Not rotated: a parallel refresh with this token committed first.
        refresh: isRotated ? refresh : null,
      };
    }

    // The previous token: it has already been rotated.
    const isWithinGrace =
      session.rotatedAt !== null &&
      now - session.rotatedAt.getTime() < REUSE_GRACE_MS;

    if (isWithinGrace) {
      return {
        access: await this.issueAccessToken(session, now),
        refresh: null,
      };
    }

    session.revokedAt = new Date(now);
    await this.sessions.flush();
    this.logger.warn(
      `Refresh token reuse detected, session ${session.id} revoked`,
    );

    return null;
  }

  async revoke(sessionId: string): Promise<void> {
    const session = await this.sessions.findOne({ id: sessionId });

    if (!session || session.revokedAt) return;

    session.revokedAt = new Date();
    await this.sessions.flush();
  }

  private async issueAccessToken(
    session: AuthSession,
    now: number,
  ): Promise<SessionToken> {
    const payload: AccessTokenPayload = {
      sub: session.user.id,
      sid: session.id,
    };
    const token = await this.jwt.signAsync<AccessTokenPayload>(payload);

    return { token, expiresAt: this.accessExpiry(now) };
  }

  private newRefreshToken(now: number): SessionToken {
    return {
      token: generateRefreshToken(),
      expiresAt: this.refreshExpiry(now),
    };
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
