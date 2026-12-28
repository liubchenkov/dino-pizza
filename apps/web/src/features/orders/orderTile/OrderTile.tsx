"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import pizzaOrder from "./assets/pizza-order.svg";
import { useOrderTile } from "./useOrderTile";

export function OrderTile() {
  const { state } = useOrderTile();

  if (state.hasNoOrders) {
    return (
      <Link href={ROUTES.home} className={bentoTileVariants()}>
        <BentoTileContent
          illustration={pizzaOrder}
          title="Сделайте первый заказ"
          footer={<BentoTileBadge>Открыть меню</BentoTileBadge>}
        />
      </Link>
    );
  }

  return (
    <Link href={ROUTES.orders} className={bentoTileVariants()}>
      <BentoTileContent
        illustration={pizzaOrder}
        title="Мои заказы"
        description={state.error ? "Не удалось загрузить" : undefined}
        footer={
          state.activeOrderCount > 0 ? (
            <BentoTileBadge className="bg-primary text-primary-foreground dark:bg-primary">
              К оплате: {state.activeOrderCount}
            </BentoTileBadge>
          ) : (
            state.orderCount > 0 && (
              <BentoTileBadge>Заказов: {state.orderCount}</BentoTileBadge>
            )
          )
        }
      />
    </Link>
  );
}
