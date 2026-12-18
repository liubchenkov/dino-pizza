import { cn } from "@/shared/lib/cn";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Text } from "@/shared/ui/text";

import type { CartItem } from "../cart.types";

type CartItemPriceProps = {
  item: CartItem;
  className?: string;
};

export function CartItemPrice({ item, className }: CartItemPriceProps) {
  return (
    <Text weight="bold" className={cn("tabular-nums", className)}>
      {formatPrice(item.linePrice)}
    </Text>
  );
}
