import { Migrator } from "@mikro-orm/migrations";
import { defineConfig } from "@mikro-orm/postgresql";
import { SeedManager } from "@mikro-orm/seeder";

import { AuthSession } from "@/modules/auth/sessions/auth-session.entity.js";
import { RefreshToken } from "@/modules/auth/sessions/refresh-token.entity.js";
import { ProductIngredient } from "@/modules/products/entities/product-ingredient.entity.js";
import { ProductOption } from "@/modules/products/entities/product-option.entity.js";
import { ProductSize } from "@/modules/products/entities/product-size.entity.js";
import { Product } from "@/modules/products/entities/product.entity.js";
import { User } from "@/modules/users/user.entity.js";

export function createOrmConfig(clientUrl: string) {
  return defineConfig({
    clientUrl,
    // The entity registry: add every new entity here. The app and the
    // MikroORM CLI share this config.
    entities: [
      User,
      AuthSession,
      RefreshToken,
      Product,
      ProductSize,
      ProductOption,
      ProductIngredient,
    ],
    extensions: [Migrator, SeedManager],
    migrations: {
      path: "dist/database/migrations",
      pathTs: "src/database/migrations",
    },
    seeder: {
      path: "dist/database/seeders",
      pathTs: "src/database/seeders",
    },
  });
}
