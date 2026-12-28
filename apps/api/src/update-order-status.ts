import { MikroORM } from "@mikro-orm/postgresql";
import { isUUID } from "class-validator";

import config from "./mikro-orm.config.js";
import { Order } from "./modules/orders/entities/order.entity.js";

const [orderId, next] = process.argv.slice(2);
if (!isUUID(orderId) || (next !== "delivering" && next !== "delivered")) {
  throw new Error("Usage: pnpm order:status <order-uuid> delivering|delivered");
}

const orm = await MikroORM.init(config);
try {
  const orders = orm.em.fork().getRepository(Order);
  if (!(await orders.advanceDelivery(orderId, next))) {
    throw new Error("Order not found or delivery transition not allowed");
  }
  console.log(`Order ${orderId}: ${next}`);
} finally {
  await orm.close();
}
