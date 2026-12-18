import type { OrderItemResponse } from "@khrumko-pizza/types";
import Image from "next/image";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Text } from "@/shared/ui/text";

type OrderCardItemProps = {
  item: OrderItemResponse;
};

export function OrderCardItem({ item }: OrderCardItemProps) {
  return (
    <li className="flex items-center gap-4">
      <div className="relative h-17.25 w-16.5 shrink-0 overflow-hidden">
        {item.img ? (
          <div className="absolute top-0 left-0 h-[101.41%] w-[106.02%]">
            <Image
              src={item.img}
              alt={item.name}
              fill
              sizes="70px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="size-full rounded-full bg-muted" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Text weight="medium" className="tabular-nums">
          {formatPrice(item.unitPrice * item.quantity)}
        </Text>
        <Text weight="medium">
          {item.quantity > 1 ? `${item.name} × ${item.quantity}` : item.name}
        </Text>
      </div>
    </li>
  );
}
