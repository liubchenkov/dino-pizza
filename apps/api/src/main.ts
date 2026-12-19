import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { Logger } from "nestjs-pino";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import { AppModule } from "./app.module.js";
import { configureApp } from "./app.setup.js";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
    bufferLogs: true,
  });

  app.useLogger(app.get(Logger));
  configureApp(app);

  const config =
    app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

  app.set(
    "trust proxy",
    config.getOrThrow("TRUST_PROXY_HOPS", { infer: true }),
  );

  app.enableShutdownHooks();

  await app.listen(config.getOrThrow("PORT", { infer: true }));
}
await bootstrap();
