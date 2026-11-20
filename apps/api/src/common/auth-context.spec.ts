import { HttpException } from "@nestjs/common";
import type { Request } from "express";

import { readAuthContext } from "./auth-context.js";

describe("readAuthContext", () => {
  it("returns request.auth when the guard has set it", () => {
    const auth = { userId: "user-1", sessionId: "session-1" };
    const request = { auth } as Request;

    const result = readAuthContext(request);

    expect(result).toBe(auth);
  });

  // No request.auth means a programmer error (a @Public() route, or the guard
  // is not registered), not an unauthenticated client: a plain Error that
  // ends up as a 500, never an HTTP exception such as a 401.
  it("throws a plain Error, not an HTTP exception, when request.auth is missing", () => {
    const request = {} as Request;

    const act = () => readAuthContext(request);

    expect(act).toThrow(/request\.auth is missing/);
    expect(act).not.toThrow(HttpException);
  });
});
