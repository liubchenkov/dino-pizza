import { XIcon } from "@phosphor-icons/react/ssr";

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
      <XIcon weight="bold" className="size-4" />
    </Button>
  );
}
