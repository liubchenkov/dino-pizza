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

export type RefreshedTokens = {
  access: SessionToken;
  // null for a refresh that lost a race with the same token: the winner
  // has already set the new refresh cookie in the shared browser jar.
  refresh: SessionToken | null;
};
