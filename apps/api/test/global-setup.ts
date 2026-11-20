import { MikroORM } from "@mikro-orm/postgresql";
import type { TestProject } from "vitest/node";

import { createOrmConfig } from "@/database/orm.config.js";

// Runs once before all e2e files: brings the test database schema up to
// date, so a new migration never needs a manual step before `test:e2e`.
export default async function setup(project: TestProject): Promise<void> {
  // Global setup runs in Vitest's main process, where `test.env` is not
  // applied yet: read the URL from the config instead of process.env.
  const url = project.config.env.DATABASE_URL ?? "";

  // The tests truncate every table. Refuse to touch anything that does not
  // look like a test database, whatever env leaked into the run.
  if (!URL.canParse(url) || !new URL(url).pathname.endsWith("_test")) {
    throw new Error(`e2e refuses to run against a non-test database: ${url}`);
  }

  const orm = await MikroORM.init(createOrmConfig(url));
  try {
    await orm.migrator.up();
  } finally {
    await orm.close();
  }
}
