import { ORDER_DELIVERY_TRANSITIONS } from "./orders.constants.js";

export type OrderDeliveryTransition =
  (typeof ORDER_DELIVERY_TRANSITIONS)[keyof typeof ORDER_DELIVERY_TRANSITIONS];
