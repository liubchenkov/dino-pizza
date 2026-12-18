import { getVariantLabel } from "@/shared/lib/getVariantLabel";
import { Text } from "@/shared/ui/text";

import type { CartItem } from "../cart.types";

type CartItemInfoProps = {
  item: CartItem;
};

export function CartItemInfo({ item }: CartItemInfoProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Text weight="semibold">{item.name}</Text>
      <Text size="sm" weight="medium" className="text-muted-foreground">
        {getVariantLabel(item.size, item.crust)}
      </Text>
    </div>
  );
}
