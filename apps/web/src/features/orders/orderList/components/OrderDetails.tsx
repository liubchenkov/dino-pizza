import type { OrderResponse } from "@dino-pizza/types";

import { formatDeliveryAddress } from "@/shared/lib/formatDeliveryAddress";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

import { canCancelOrder } from "../../helpers/canCancelOrder";
import { canPayOrder } from "../../helpers/canPayOrder";
import { CancelOrderDialog } from "./CancelOrderDialog";
import { OrderItem } from "./OrderItem";
import { OrderPayLink } from "./OrderPayLink";

const ORDER_DATE = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Warsaw",
});

export function OrderDetails({ order }: { order: OrderResponse }) {
  return (
    <div className="flex flex-col gap-6 pt-2 sm:gap-7">
      <div className="flex flex-col gap-1 text-sm wrap-anywhere">
        <p className="text-foreground">
          <span className="sr-only">Адрес доставки: </span>
          {formatDeliveryAddress(order.address)}
        </p>
        <time dateTime={order.createdAt} className="text-muted-foreground">
          {ORDER_DATE.format(new Date(order.createdAt))}
        </time>
        {order.address.courierComment && (
          <p className="text-muted-foreground">
            Курьеру: {order.address.courierComment}
          </p>
        )}
      </div>
      <ul className="flex flex-col gap-4">
        {order.items.map((item, index) => (
          <OrderItem key={index} item={item} />
        ))}
      </ul>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <p className="text-xl font-bold tabular-nums">
            Итого {formatPrice(order.totalPrice)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Бесплатная доставка
          </p>
        </div>
        {canCancelOrder(order) && (
          <div
            role="group"
            aria-label="Действия с заказом"
            className="grid auto-cols-fr grid-flow-col gap-2 sm:ml-auto sm:auto-cols-auto sm:gap-3"
          >
            <CancelOrderDialog order={order}>
              <Button
                variant="secondary"
                className="h-auto min-h-12 px-2 font-semibold whitespace-normal sm:px-6"
              >
                Отменить заказ
              </Button>
            </CancelOrderDialog>
            {canPayOrder(order) && <OrderPayLink order={order} />}
          </div>
        )}
      </div>
    </div>
  );
}
