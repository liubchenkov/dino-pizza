import type { OrderResponse } from "@dino-pizza/types";
import { CaretDownIcon } from "@phosphor-icons/react/ssr";

import { formatOrderNumber } from "@/shared/lib/formatOrderNumber";
import { formatPrice } from "@/shared/lib/formatPrice";

import { OrderImage } from "./OrderImage";
import { OrderStatusBadge } from "./OrderStatusBadge";

const PREVIEW_LIMIT = 3;

export function OrderSummary({ order }: { order: OrderResponse }) {
  return (
    <span className="flex items-center gap-2 sm:gap-4">
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="text-lg font-bold transition-colors group-hover:text-primary sm:text-xl">
          <span className="max-[380px]:sr-only">Заказ </span>№
          {formatOrderNumber(order.id)}
        </span>
        <OrderStatusBadge status={order.status} />
      </span>
      <span
        aria-hidden
        className="hidden items-center gap-1 group-aria-expanded:hidden md:flex"
      >
        {order.items.slice(0, PREVIEW_LIMIT).map((item, index) => (
          <OrderImage key={index} item={item} small />
        ))}
        {order.items.length > PREVIEW_LIMIT && (
          <span className="text-sm font-semibold text-muted-foreground">
            +{order.items.length - PREVIEW_LIMIT}
          </span>
        )}
      </span>
      <span className="shrink-0 text-lg font-bold whitespace-nowrap tabular-nums group-aria-expanded:hidden sm:text-xl md:ml-3">
        {formatPrice(order.totalPrice)}
      </span>
      <CaretDownIcon
        aria-hidden
        weight="bold"
        className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
      />
    </span>
  );
}
