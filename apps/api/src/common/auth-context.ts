import type { Request } from "express";

export type AuthContext = {
  userId: string;
  sessionId: string;
};

export const readAuthContext = (req: Request): AuthContext => {
  if (!req.auth) {
    throw new Error(
      "request.auth is missing: @CurrentUserId/@CurrentSessionId used on a @Public() route",
    );
  }

  return req.auth;
};
