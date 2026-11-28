import Image from "next/image";
import { Fragment } from "react";

import { type CartItem, getSizeLabel } from "@/features/cart";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Separator } from "@/shared/ui/separator";
import { Text } from "@/shared/ui/text";

type CheckoutItemsProps = {
  items: CartItem[];
};

export function CheckoutItems({ items }: CheckoutItemsProps) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {index > 0 && (
            <li aria-hidden>
              <Separator />
            </li>
          )}
          <li className="flex items-start gap-4">
            <div className="relative h-17.25 w-16.5 shrink-0 overflow-hidden">
              {/* The photo is slightly larger than its box, as in the mockup. */}
              <div className="absolute top-0 left-0 h-[101.41%] w-[106.02%]">
                <Image
                  src={item.img}
                  alt={item.name}
                  fill
                  sizes="70px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Text weight="medium" className="tabular-nums">
                {formatPrice(item.linePrice)}
              </Text>
              <Text weight="medium">{item.name}</Text>
              <Text size="sm" weight="medium" className="text-muted-foreground">
                {getSizeLabel(item.size)}
                {item.quantity > 1 && ` · ${item.quantity} шт.`}
              </Text>
            </div>
          </li>
        </Fragment>
      ))}
    </ul>
  );
}
