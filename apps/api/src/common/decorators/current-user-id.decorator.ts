import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { Request } from "express";

import { readAuthContext } from "../auth-context.js";

export const CurrentUserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string =>
    readAuthContext(ctx.switchToHttp().getRequest<Request>()).userId,
);
