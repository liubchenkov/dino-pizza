import { X } from "lucide-react";

import { Button } from "@/shared/ui/button";

import type { CartItem } from "../cart.types";

type CartItemRemoveButtonProps = {
  item: CartItem;
  disabled: boolean;
  onRemove: () => void;
};

export function CartItemRemoveButton({
  item,
  disabled,
  onRemove,
}: CartItemRemoveButtonProps) {
  return (
    <Button
      type="button"
      size="icon-xs"
      variant="plain"
      aria-label={`Удалить «${item.name}» из корзины`}
      disabled={disabled}
      onClick={onRemove}
      className="-mr-1"
    >
      <X className="size-4" />
    </Button>
  );
}
