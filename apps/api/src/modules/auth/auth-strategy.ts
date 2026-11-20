import type {
  AuthenticationResult,
  SessionMeta,
  SessionToken,
} from "./auth.types.js";

export interface AuthStrategy {
  createSession(userId: string, meta: SessionMeta): Promise<SessionToken>;
  authenticate(token: string): Promise<AuthenticationResult | null>;
  revoke(sessionId: string): Promise<void>;
}

export const AUTH_STRATEGY_TOKEN = Symbol("AuthStrategy");
