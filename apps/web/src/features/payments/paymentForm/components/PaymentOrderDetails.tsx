import type { OrderResponse } from "@dino-pizza/types";
import Image from "next/image";

import pizzaPattern from "@/shared/assets/pizza-pattern.svg";
import { formatOrderNumber } from "@/shared/lib/formatOrderNumber";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

type PaymentOrderDetailsProps = {
  order: OrderResponse;
  amount: number;
};

export function PaymentOrderDetails({
  order,
  amount,
}: PaymentOrderDetailsProps) {
  const address = order.address;

  return (
    <aside className="relative isolate overflow-hidden rounded-3xl bg-secondary dark:bg-card">
      <Image
        src={pizzaPattern}
        unoptimized
        alt=""
        className="absolute top-0 right-0 -z-10 h-24 w-2/5 mask-l-from-30% object-cover object-right opacity-20"
      />
      <div className="flex flex-col gap-3 p-4 sm:gap-5 sm:p-6">
        <Heading as="h2" size={4} weight="bold">
          Заказ №{formatOrderNumber(order.id)}
        </Heading>
        <div className="flex flex-col gap-0.5">
          <Text size="sm" weight="medium" className="text-muted-foreground">
            Адрес доставки
          </Text>
          <Text weight="medium" className="wrap-anywhere">
            {address.city}, {address.street}, {address.house}
            {address.apartment && `, кв. ${address.apartment}`}
          </Text>
        </div>
      </div>
      <div
        aria-hidden
        className="-mx-2 flex h-0 items-center before:size-4 before:rounded-full before:bg-background after:size-4 after:rounded-full after:bg-background"
      >
        <div className="flex-1 border-t-2 border-dashed border-foreground/10" />
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 p-4 sm:p-6">
        <Text weight="semibold">К оплате</Text>
        <Text weight="bold" className="text-2xl tracking-tight tabular-nums">
          {formatPrice(amount)}
        </Text>
      </div>
    </aside>
  );
}
