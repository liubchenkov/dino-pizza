import { createHash, randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { AuthStrategy } from "../auth-strategy.js";
import type {
  AuthenticationResult,
  SessionMeta,
  SessionToken,
} from "../auth.types.js";
import { AuthSessionRepository } from "./auth-session.repository.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const RENEW_INTERVAL_MS = 60 * 60 * 1000;

@Injectable()
export class SessionStrategy implements AuthStrategy {
  constructor(
    private readonly sessions: AuthSessionRepository,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async createSession(
    userId: string,
    meta: SessionMeta,
  ): Promise<SessionToken> {
    const token = this.generateToken();
    const session = this.sessions.create({
      user: userId,
      tokenHash: this.hashToken(token),
      userAgent: meta.userAgent,
      ip: meta.ip,
      expiresAt: this.newExpiry(Date.now()),
    });

    await this.sessions.persist(session).flush();

    return { token, expiresAt: session.expiresAt };
  }

  async authenticate(token: string): Promise<AuthenticationResult | null> {
    const session = await this.sessions.findOne({
      tokenHash: this.hashToken(token),
    });
    const now = Date.now();

    if (!session || session.revokedAt || session.expiresAt.getTime() <= now) {
      return null;
    }

    let renewedExpiresAt: Date | null = null;

    if (now - session.lastUsedAt.getTime() >= RENEW_INTERVAL_MS) {
      session.lastUsedAt = new Date(now);
      session.expiresAt = this.newExpiry(now);
      await this.sessions.persist(session).flush();
      renewedExpiresAt = session.expiresAt;
    }

    return {
      context: { userId: session.user.id, sessionId: session.id },
      renewedExpiresAt,
    };
  }

  async revoke(sessionId: string): Promise<void> {
    await this.sessions.nativeUpdate(
      { id: sessionId, revokedAt: null },
      { revokedAt: new Date() },
    );
  }

  private newExpiry(from: number): Date {
    const ttlDays = this.config.get("SESSION_TTL_DAYS", { infer: true });
    return new Date(from + ttlDays * DAY_MS);
  }

  private generateToken(): string {
    return randomBytes(32).toString("base64url");
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
