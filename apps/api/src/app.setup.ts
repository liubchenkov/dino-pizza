import { type INestApplication, ValidationPipe } from "@nestjs/common";
import cookieParser from "cookie-parser";
import helmet from "helmet";

// Everything main.ts sets up on the app instance, in one place: e2e tests
// call it too, so they run against the same prefix, pipes and middleware
// as production. Anything registered through DI (APP_GUARD, ...) does not
// belong here: the testing module picks it up on its own.
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix("api");

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.use(helmet());
  app.use(cookieParser());
}
