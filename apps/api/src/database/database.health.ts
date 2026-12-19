import { EntityManager } from "@mikro-orm/postgresql";
import { Injectable, Logger } from "@nestjs/common";
import { HealthIndicatorService } from "@nestjs/terminus";

const DATABASE_CHECK_TIMEOUT_MS = 1000;

@Injectable()
export class DatabaseHealthIndicator {
  private readonly logger = new Logger(DatabaseHealthIndicator.name);

  constructor(
    private readonly healthIndicators: HealthIndicatorService,
    private readonly em: EntityManager,
  ) {}

  check(key: string) {
    return this.healthIndicators
      .check(key)
      .attempt(async () => {
        try {
          await this.em.getConnection().execute("select 1");
        } catch (error) {
          this.logger.error({ err: error }, "Database health check failed");
          throw new Error("Database is unavailable");
        }
      })
      .withTimeout(DATABASE_CHECK_TIMEOUT_MS);
  }
}
