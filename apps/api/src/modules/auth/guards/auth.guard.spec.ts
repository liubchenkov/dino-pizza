import { type ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request, Response } from "express";

import { Public } from "@/common/decorators/public.decorator.js";

import type { AuthStrategy } from "../auth-strategy.js";
import { SESSION_COOKIE_NAME } from "../auth.constants.js";
import type { SessionCookie } from "../session-cookie.js";
import { AuthGuard } from "./auth.guard.js";

// Real classes with real decorators: the guard reads @Public() through the
// real Reflector, so the tests also cover the metadata key and the
// handler-over-class lookup.
class ProtectedController {
  secret(this: void) {}
}

class MixedController {
  @Public()
  open(this: void) {}
}

@Public()
class PublicController {
  anything(this: void) {}
}

type Handler = (...args: never[]) => unknown;

const response = {} as Response;

const contextFor = (
  controller: new () => object,
  handler: Handler,
  request: Partial<Request>,
): ExecutionContext =>
  ({
    getClass: () => controller,
    getHandler: () => handler,
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  }) as unknown as ExecutionContext;

describe("AuthGuard", () => {
  const authenticate = vi.fn();
  const set = vi.fn();
  const guard = new AuthGuard(
    new Reflector(),
    { authenticate } as unknown as AuthStrategy,
    { set } as unknown as SessionCookie,
  );

  const auth = { userId: "user-1", sessionId: "session-1" };

  const protectedRoute = (request: Partial<Request>) =>
    contextFor(
      ProtectedController,
      ProtectedController.prototype.secret,
      request,
    );

  const withToken = (token: string): Partial<Request> => ({
    cookies: { [SESSION_COOKIE_NAME]: token },
  });

  beforeEach(() => {
    authenticate.mockReset();
    set.mockReset();
  });

  it.each([
    ["the handler", MixedController, MixedController.prototype.open],
    ["the class", PublicController, PublicController.prototype.anything],
  ])(
    "lets a request through without a session when @Public() is on %s",
    async (_where, controller, handler) => {
      const context = contextFor(controller, handler, { cookies: {} });

      await expect(guard.canActivate(context)).resolves.toBe(true);
      expect(authenticate).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["there is no session cookie", {}],
    // cookie-parser turns `sid=j:{...}` into an object
    ["the cookie is not a string", { [SESSION_COOKIE_NAME]: { a: 1 } }],
  ])(
    "rejects with 401 when %s, without asking the strategy",
    async (_case, cookies) => {
      const context = protectedRoute({ cookies });

      await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(authenticate).not.toHaveBeenCalled();
    },
  );

  it("rejects with 401 when the strategy does not recognize the token", async () => {
    authenticate.mockResolvedValue(null);
    const context = protectedRoute(withToken("unknown-token"));

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(authenticate).toHaveBeenCalledWith("unknown-token");
    expect(set).not.toHaveBeenCalled();
  });

  it("puts the auth context on the request when the session is valid", async () => {
    authenticate.mockResolvedValue({ context: auth, renewedExpiresAt: null });
    const request = withToken("valid-token");

    await expect(guard.canActivate(protectedRoute(request))).resolves.toBe(
      true,
    );
    expect(authenticate).toHaveBeenCalledWith("valid-token");
    expect(request.auth).toBe(auth);
  });

  it("re-sets the same token when the session was renewed", async () => {
    const renewedExpiresAt = new Date("2026-12-15T12:00:00.000Z");
    authenticate.mockResolvedValue({ context: auth, renewedExpiresAt });

    await guard.canActivate(protectedRoute(withToken("valid-token")));

    expect(set).toHaveBeenCalledExactlyOnceWith(response, "valid-token");
  });

  it("does not touch the cookie when the session was not renewed", async () => {
    authenticate.mockResolvedValue({ context: auth, renewedExpiresAt: null });

    await guard.canActivate(protectedRoute(withToken("valid-token")));

    expect(set).not.toHaveBeenCalled();
  });
});
