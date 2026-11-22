export type SessionMeta = {
  userAgent: string | null;
  ip: string | null;
};

export type SessionToken = {
  token: string;
  expiresAt: Date;
};

export type IssuedTokens = {
  access: SessionToken;
  refresh: SessionToken;
};
