import { randomUUID } from "node:crypto";
import { hostname } from "node:os";

import type { ConfigService } from "@nestjs/config";
import type { Request, Response } from "express";
import type { Params } from "nestjs-pino";
import { type LevelWithSilent, stdTimeFunctions } from "pino";
import type { StdSerializedResults } from "pino-http";

import { type EnvironmentVariables, NodeEnv } from "./env.validation.js";

const SERVICE_NAME = "khrumko-pizza-api";
const REQUEST_ID_HEADER = "x-request-id";
const REQUEST_ID_PATTERN = /^[\w-]{1,128}$/;
const IGNORED_PATHS = new Set(["/api/health", "/api/ready"]);

function resolveRequestId(req: Request, res: Response): string {
  const incoming = req.headers[REQUEST_ID_HEADER];
  const requestId =
    typeof incoming === "string" && REQUEST_ID_PATTERN.test(incoming)
      ? incoming
      : randomUUID();

  res.setHeader(REQUEST_ID_HEADER, requestId);

  return requestId;
}

function resolveLogLevel(
  _req: Request,
  res: Response,
  error?: Error,
): LevelWithSilent {
  if (error || res.statusCode >= 500) return "error";
  if (res.statusCode >= 400) return "warn";
  return "info";
}

function formatRequestMessage(req: Request, res: Response): string {
  return `${req.method} ${req.originalUrl} ${res.statusCode}`;
}

export function createLoggerParams(
  config: ConfigService<EnvironmentVariables, true>,
): Params<Request, Response> {
  const env = config.get("NODE_ENV", { infer: true });

  return {
    pinoHttp: {
      level: config.get("LOG_LEVEL", { infer: true }),
      base: { service: SERVICE_NAME, env, hostname: hostname() },
      timestamp: stdTimeFunctions.isoTime,
      formatters: { level: (label) => ({ level: label }) },
      genReqId: resolveRequestId,
      customLogLevel: resolveLogLevel,
      customSuccessMessage: formatRequestMessage,
      customErrorMessage: formatRequestMessage,
      customProps: (req) => ({ userId: req.auth?.userId }),
      autoLogging: {
        ignore: (req) => IGNORED_PATHS.has(req.originalUrl.split("?", 1)[0]),
      },
      serializers: {
        req: (req: StdSerializedResults["req"]) => ({
          id: req.id,
          method: req.method,
          url: (req.raw as Request).originalUrl,
        }),
        res: (res: StdSerializedResults["res"]) => ({
          statusCode: res.statusCode,
        }),
      },
      transport:
        env === NodeEnv.Development
          ? {
              target: "pino-pretty",
              options: {
                singleLine: true,
                translateTime: "SYS:HH:MM:ss",
                ignore: "pid,hostname,service,env,req.method,req.url,res",
              },
            }
          : undefined,
    },
  };
}
