import { existsSync } from "node:fs";

import { validateEnv } from "@/config/env.validation.js";
import { createOrmConfig } from "@/database/orm.config.js";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default createOrmConfig(validateEnv(process.env).DATABASE_URL);
