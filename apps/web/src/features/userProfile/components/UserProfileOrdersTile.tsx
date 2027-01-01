import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import pizzaOrder from "../assets/pizza-order.webp";
import type { UserProfileState } from "../useUserProfile";

type UserProfileOrdersTileProps = {
  orders: UserProfileState["orders"];
};

export function UserProfileOrdersTile({ orders }: UserProfileOrdersTileProps) {
  return (
    <Link href={ROUTES.orders} className={bentoTileVariants()}>
      <BentoTileContent
        illustration={pizzaOrder}
        title="Мои заказы"
        description={orders.error ? "Не удалось загрузить" : undefined}
        footer={
          orders.activeOrderCount > 0 ? (
            <BentoTileBadge className="bg-primary text-primary-foreground dark:bg-primary">
              К оплате: {orders.activeOrderCount}
            </BentoTileBadge>
          ) : (
            orders.orderCount === 0 && <BentoTileBadge>Меню</BentoTileBadge>
          )
        }
      />
    </Link>
  );
}
