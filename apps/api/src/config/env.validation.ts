import { plainToInstance, Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from "class-validator";
import "reflect-metadata";

export enum NodeEnv {
  Development = "development",
  Test = "test",
  Production = "production",
}

export enum LogLevel {
  Fatal = "fatal",
  Error = "error",
  Warn = "warn",
  Info = "info",
  Debug = "debug",
  Trace = "trace",
  Silent = "silent",
}

export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsEnum(LogLevel)
  LOG_LEVEL: LogLevel = LogLevel.Info;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  JWT_ACCESS_TTL_MINUTES: number = 15;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(90)
  REFRESH_TTL_DAYS: number = 30;

  @Matches(/^sk_test_/)
  STRIPE_SECRET_KEY: string;

  @Matches(/^whsec_/)
  STRIPE_WEBHOOK_SECRET: string;

  @IsUrl({ require_tld: false })
  NOMINATIM_BASE_URL: string = "https://nominatim.openstreetmap.org";

  @IsString()
  @IsNotEmpty()
  NOMINATIM_USER_AGENT: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  TRUST_PROXY_HOPS: number = 1;
}

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(env);

  if (errors.length > 0) {
    throw new Error(`Invalid environment: ${errors.toString()}`);
  }

  return env;
}
