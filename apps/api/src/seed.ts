import { MikroORM } from "@mikro-orm/postgresql";
import { Logger } from "@nestjs/common";

import { validateEnv } from "@/config/env.validation.js";
import { createOrmConfig } from "@/database/orm.config.js";
import { DatabaseSeeder } from "@/database/seeders/DatabaseSeeder.js";

const logger = new Logger("Seed");

const orm = await MikroORM.init(
  createOrmConfig(validateEnv(process.env).DATABASE_URL),
);

try {
  await orm.seeder.seed(DatabaseSeeder);
  logger.log("Menu is up to date");
} finally {
  await orm.close();
}
