import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import pizzaOrder from "../assets/pizza-order.webp";

export function UserProfileFirstOrderTile() {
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
