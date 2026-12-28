import { Collapsible } from "@base-ui/react/collapsible";
import type { OrderResponse } from "@dino-pizza/types";

import { Heading } from "@/shared/ui/heading";

import { OrderDetails } from "./OrderDetails";
import { OrderSummary } from "./OrderSummary";

type OrderGroupProps = {
  label: string;
  orders: OrderResponse[];
  defaultOpen?: boolean;
  showHeading?: boolean;
};

export function OrderGroup({
  label,
  orders,
  defaultOpen = false,
  showHeading,
}: OrderGroupProps) {
  return (
    <section aria-label={label}>
      {showHeading && (
        <Heading as="h2" size={3} weight="bold" className="mt-5 mb-6">
          {label}
        </Heading>
      )}
      <div className="divide-y divide-foreground/20">
        {orders.map((order) => (
          <Collapsible.Root
            key={order.id}
            defaultOpen={defaultOpen}
            className="pb-8 not-first:pt-8 sm:pb-10 sm:not-first:pt-10"
          >
            <Collapsible.Trigger className="group w-full text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">
              <OrderSummary order={order} />
            </Collapsible.Trigger>
            <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-250 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
              <OrderDetails order={order} />
            </Collapsible.Panel>
          </Collapsible.Root>
        ))}
      </div>
    </section>
  );
}
