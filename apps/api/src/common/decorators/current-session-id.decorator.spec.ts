import type { ExecutionContext } from "@nestjs/common";
import { ROUTE_ARGS_METADATA } from "@nestjs/common/constants.js";

import { CurrentSessionId } from "./current-session-id.decorator.js";

type Factory = (data: unknown, ctx: ExecutionContext) => unknown;

// See current-user-id.decorator.spec.ts: read the factory back from the
// route-arguments metadata of a decorated dummy method.
const factoryOf = (): Factory => {
  class Dummy {
    handler(@CurrentSessionId() _sessionId: string) {}
  }
  const args = Reflect.getMetadata(
    ROUTE_ARGS_METADATA,
    Dummy,
    "handler",
  ) as Record<string, { factory: Factory }>;

  return Object.values(args)[0].factory;
};

const contextWith = (request: object) =>
  ({
    switchToHttp: () => ({ getRequest: () => request }),
  }) as unknown as ExecutionContext;

describe("@CurrentSessionId()", () => {
  const factory = factoryOf();

  it("resolves to the sessionId of request.auth", () => {
    const ctx = contextWith({
      auth: { userId: "user-1", sessionId: "session-1" },
    });

    const result = factory(undefined, ctx);

    expect(result).toBe("session-1");
  });

  it("throws when request.auth is missing", () => {
    const ctx = contextWith({});

    const act = () => factory(undefined, ctx);

    expect(act).toThrow(/request\.auth is missing/);
  });
});
