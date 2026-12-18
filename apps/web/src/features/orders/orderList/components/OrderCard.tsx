import type { OrderResponse } from "@khrumko-pizza/types";
import type { Route } from "next";
import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { formatOrderDate } from "@/shared/lib/formatOrderDate";
import { formatOrderNumber } from "@/shared/lib/formatOrderNumber";
import { formatPrice } from "@/shared/lib/formatPrice";
import { buttonVariants } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import { isActiveOrder } from "../helpers/isActiveOrder";
import { OrderCardItem } from "./OrderCardItem";

type OrderCardProps = {
  order: OrderResponse;
};

export function OrderCard({ order }: OrderCardProps) {
  return (
    <article className="flex w-120 max-w-full shrink-0 snap-start flex-col gap-4 rounded-3xl bg-secondary p-6">
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-col">
          <Text size="sm" weight="medium" className="text-muted-foreground">
            Заказ №{formatOrderNumber(order.id)}
          </Text>
          <Text weight="medium">
            <time dateTime={order.createdAt}>
              {formatOrderDate(new Date(order.createdAt))}
            </time>
          </Text>
        </div>

        <ul className="flex flex-col gap-4">
          {order.items.map((item, index) => (
            <OrderCardItem key={index} item={item} />
          ))}
        </ul>

        <div className="flex flex-col">
          <Text size="sm" weight="medium" className="text-muted-foreground">
            Сумма
          </Text>
          <Text weight="medium" className="text-2xl leading-8 tabular-nums">
            {formatPrice(order.totalPrice)}
          </Text>
        </div>
      </div>

      {isActiveOrder(order) && (
        <Link
          href={`${ROUTES.checkout}/${order.id}` as Route}
          className={buttonVariants({ className: "h-13 w-full px-6" })}
        >
          Подробнее
        </Link>
      )}
    </article>
  );
}
