import { Migrator } from "@mikro-orm/migrations";
import { defineConfig } from "@mikro-orm/postgresql";
import { SeedManager } from "@mikro-orm/seeder";

import { AuthSession } from "@/modules/auth/sessions/auth-session.entity.js";
import { CartItem } from "@/modules/cart/cart-item.entity.js";
import { DeliveryAddress } from "@/modules/orders/entities/delivery-address.embeddable.js";
import { OrderItem } from "@/modules/orders/entities/order-item.entity.js";
import { Order } from "@/modules/orders/entities/order.entity.js";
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
      Product,
      ProductSize,
      ProductOption,
      ProductIngredient,
      CartItem,
      Order,
      OrderItem,
      DeliveryAddress,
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
