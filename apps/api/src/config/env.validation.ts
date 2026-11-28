import { plainToInstance, Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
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

export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  // HS256 key: at least 256 bits (RFC 7518 §3.2).
  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  JWT_ACCESS_TTL_MINUTES: number = 15;

  // Lifetime of a login (AuthSession) and of each refresh token in it.
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(90)
  REFRESH_TTL_DAYS: number = 30;

  // Test mode only: a live key (sk_live_) would move real money.
  @Matches(/^sk_test_/)
  STRIPE_SECRET_KEY: string;

  // Signing secret of the webhook endpoint (`stripe listen` prints one).
  @Matches(/^whsec_/)
  STRIPE_WEBHOOK_SECRET: string;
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
