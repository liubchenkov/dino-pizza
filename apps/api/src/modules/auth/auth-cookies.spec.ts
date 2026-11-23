import type { ConfigService } from "@nestjs/config";
import type { Response } from "express";

import { type EnvironmentVariables, NodeEnv } from "@/config/env.validation.js";

import { AuthCookies } from "./auth-cookies.js";
import { REFRESH_COOKIE_NAME, SESSION_COOKIE_NAME } from "./auth.constants.js";
import type { IssuedTokens } from "./auth.types.js";

const configFor = (nodeEnv: NodeEnv) =>
  ({ get: () => nodeEnv }) as unknown as ConfigService<
    EnvironmentVariables,
    true
  >;

describe("AuthCookies", () => {
  const cookie = vi.fn();
  const clearCookie = vi.fn();
  const res = { cookie, clearCookie } as unknown as Response;

  const tokens: IssuedTokens = {
    access: {
      token: "access-token",
      expiresAt: new Date("2026-12-01T12:15:00.000Z"),
    },
    refresh: {
      token: "refresh-token",
      expiresAt: new Date("2026-12-31T12:00:00.000Z"),
    },
  };

  const devAttributes = {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("sets the access token in an HttpOnly cookie that expires with it", () => {
    new AuthCookies(configFor(NodeEnv.Development)).set(res, tokens);

    expect(cookie).toHaveBeenCalledWith(SESSION_COOKIE_NAME, "access-token", {
      ...devAttributes,
      expires: tokens.access.expiresAt,
    });
  });

  it("sets the refresh token in its own cookie that expires with it", () => {
    new AuthCookies(configFor(NodeEnv.Development)).set(res, tokens);

    expect(cookie).toHaveBeenCalledWith(REFRESH_COOKIE_NAME, "refresh-token", {
      ...devAttributes,
      expires: tokens.refresh.expiresAt,
    });
  });

  it("leaves the refresh cookie alone when no refresh token was issued", () => {
    new AuthCookies(configFor(NodeEnv.Development)).set(res, {
      ...tokens,
      refresh: null,
    });

    expect(cookie).toHaveBeenCalledExactlyOnceWith(
      SESSION_COOKIE_NAME,
      "access-token",
      expect.any(Object),
    );
  });

  // A browser deletes a cookie only when the Set-Cookie that clears it
  // matches the original attributes (Express docs for res.clearCookie).
  it.each([NodeEnv.Development, NodeEnv.Production])(
    "clears both cookies with exactly the attributes it set them with (%s)",
    (nodeEnv) => {
      const authCookies = new AuthCookies(configFor(nodeEnv));

      authCookies.set(res, tokens);
      authCookies.clear(res);

      for (const [name, , options] of cookie.mock.calls as [
        string,
        string,
        { expires: Date },
      ][]) {
        const { expires: _expires, ...setOptions } = options;
        expect(clearCookie).toHaveBeenCalledWith(name, setOptions);
      }
      expect(clearCookie).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    [NodeEnv.Production, true],
    [NodeEnv.Development, false],
    [NodeEnv.Test, false],
  ])(
    "marks both cookies Secure only in production (%s → %s)",
    (nodeEnv, secure) => {
      new AuthCookies(configFor(nodeEnv)).set(res, tokens);

      for (const name of [SESSION_COOKIE_NAME, REFRESH_COOKIE_NAME]) {
        expect(cookie).toHaveBeenCalledWith(
          name,
          expect.any(String),
          expect.objectContaining({ secure }),
        );
      }
    },
  );
});
