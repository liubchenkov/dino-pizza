import type { OrderResponse } from "@khrumko-pizza/types";

import { Text } from "@/shared/ui/text";

import { OrderCard } from "./OrderCard";

type OrderListCardsProps = {
  orders: OrderResponse[];
  emptyText: string;
  scrollerRef: (element: HTMLDivElement | null) => void;
};

export function OrderListCards({
  orders,
  emptyText,
  scrollerRef,
}: OrderListCardsProps) {
  if (orders.length === 0) {
    return <Text className="text-muted-foreground">{emptyText}</Text>;
  }

  return (
    <div
      ref={scrollerRef}
      className="flex snap-x snap-mandatory [scrollbar-width:none] items-stretch gap-10 overflow-x-auto [&::-webkit-scrollbar]:hidden"
    >
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
