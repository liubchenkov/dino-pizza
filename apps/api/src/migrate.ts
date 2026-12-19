import { MikroORM } from "@mikro-orm/postgresql";
import { Logger } from "@nestjs/common";

import { validateEnv } from "@/config/env.validation.js";
import { createOrmConfig } from "@/database/orm.config.js";

const logger = new Logger("Migrate");

const orm = await MikroORM.init(
  createOrmConfig(validateEnv(process.env).DATABASE_URL),
);

try {
  const applied = await orm.migrator.up();
  logger.log(`Applied migrations: ${applied.length}`);
} finally {
  await orm.close();
}
