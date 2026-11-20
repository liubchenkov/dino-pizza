import type { AuthContext } from "@/common/auth-context.js";

export type SessionMeta = {
  userAgent: string | null;
  ip: string | null;
};

export type SessionToken = {
  token: string;
  expiresAt: Date;
};

export type AuthenticationResult = {
  context: AuthContext;
  renewedExpiresAt: Date | null;
};
