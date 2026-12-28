import type { OrderItemResponse } from "@dino-pizza/types";

import { formatPrice } from "@/shared/lib/formatPrice";
import { getVariantLabel } from "@/shared/lib/getVariantLabel";

import { OrderImage } from "./OrderImage";

export function OrderItem({ item }: { item: OrderItemResponse }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-4">
      <span className="row-span-2 flex sm:row-span-1">
        <OrderImage item={item} />
      </span>
      <div className="col-span-2 min-w-0 wrap-anywhere sm:col-span-1">
        <p className="font-medium">{item.name}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {getVariantLabel(item.size, item.crust)}
        </p>
      </div>
      <span className="min-w-16 justify-self-start rounded-full bg-secondary px-3 py-1.5 text-center text-sm leading-4 font-medium whitespace-nowrap tabular-nums">
        {item.quantity} шт.
      </span>
      <span className="min-w-20 text-right font-medium tabular-nums">
        {formatPrice(item.quantity * item.unitPrice)}
      </span>
    </li>
  );
}
