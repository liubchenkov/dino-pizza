import { plainToInstance, Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  validateSync,
} from "class-validator";
import "reflect-metadata";

export enum NodeEnv {
  Development = "development",
  Test = "test",
  Production = "production",
}

export enum AuthStrategyKind {
  Session = "session",
  Jwt = "jwt",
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

  @IsEnum(AuthStrategyKind)
  AUTH_STRATEGY: AuthStrategyKind = AuthStrategyKind.Session;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(90)
  SESSION_TTL_DAYS: number = 30;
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
