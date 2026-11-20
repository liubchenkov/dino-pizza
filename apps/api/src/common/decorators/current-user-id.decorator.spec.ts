import type { ExecutionContext } from "@nestjs/common";
import { ROUTE_ARGS_METADATA } from "@nestjs/common/constants.js";

import { CurrentUserId } from "./current-user-id.decorator.js";

type Factory = (data: unknown, ctx: ExecutionContext) => unknown;

// createParamDecorator does not expose its factory: it only stores it in the
// route-arguments metadata of the method it decorates. Decorate a dummy
// method and read the factory back, the same way Nest does on a request.
const factoryOf = (): Factory => {
  class Dummy {
    handler(@CurrentUserId() _userId: string) {}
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

describe("@CurrentUserId()", () => {
  const factory = factoryOf();

  it("resolves to the userId of request.auth", () => {
    const ctx = contextWith({
      auth: { userId: "user-1", sessionId: "session-1" },
    });

    const result = factory(undefined, ctx);

    expect(result).toBe("user-1");
  });

  it("throws when request.auth is missing", () => {
    const ctx = contextWith({});

    const act = () => factory(undefined, ctx);

    expect(act).toThrow(/request\.auth is missing/);
  });
});
