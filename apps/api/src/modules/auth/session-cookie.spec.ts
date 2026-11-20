import type { ConfigService } from "@nestjs/config";
import type { Response } from "express";

import { type EnvironmentVariables, NodeEnv } from "@/config/env.validation.js";

import { SESSION_COOKIE_NAME } from "./auth.constants.js";
import { SessionCookie } from "./session-cookie.js";

const configFor = (nodeEnv: NodeEnv) =>
  ({ get: () => nodeEnv }) as unknown as ConfigService<
    EnvironmentVariables,
    true
  >;

describe("SessionCookie", () => {
  const cookie = vi.fn();
  const clearCookie = vi.fn();
  const res = { cookie, clearCookie } as unknown as Response;
  const maxAge = 400 * 24 * 60 * 60 * 1000;

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("sets an HttpOnly, SameSite=Lax cookie on / that outlives the session (400 days)", () => {
    new SessionCookie(configFor(NodeEnv.Development)).set(res, "token");

    expect(cookie).toHaveBeenCalledWith(SESSION_COOKIE_NAME, "token", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge,
    });
  });

  // A browser deletes a cookie only when the Set-Cookie that clears it
  // matches the original attributes (Express docs for res.clearCookie).
  it.each([NodeEnv.Development, NodeEnv.Production])(
    "clears with exactly the attributes it set with (%s)",
    (nodeEnv) => {
      const sessionCookie = new SessionCookie(configFor(nodeEnv));

      sessionCookie.set(res, "token");
      sessionCookie.clear(res);

      const { maxAge: _maxAge, ...setOptions } = cookie.mock.calls[0][2];
      expect(clearCookie).toHaveBeenCalledWith(SESSION_COOKIE_NAME, setOptions);
    },
  );

  it.each([
    [NodeEnv.Production, true],
    [NodeEnv.Development, false],
    [NodeEnv.Test, false],
  ])(
    "marks the cookie Secure only in production (%s → %s)",
    (nodeEnv, secure) => {
      new SessionCookie(configFor(nodeEnv)).set(res, "token");

      expect(cookie).toHaveBeenCalledWith(
        SESSION_COOKIE_NAME,
        "token",
        expect.objectContaining({ secure }),
      );
    },
  );
});
