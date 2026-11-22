import { createHash, randomBytes } from "node:crypto";

export type AccessTokenPayload = {
  sub: string;
  sid: string;
  jti: string;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

export function isAccessTokenPayload(
  value: unknown,
): value is AccessTokenPayload {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const { sub, sid, jti } = value as Record<string, unknown>;
  return (
    isNonEmptyString(sub) && isNonEmptyString(sid) && isNonEmptyString(jti)
  );
}

export function generateRefreshToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
