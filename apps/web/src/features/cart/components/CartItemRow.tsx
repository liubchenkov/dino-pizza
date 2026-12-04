"use client";

import { Trash2 } from "lucide-react";
import Image from "next/image";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import type { CartItem } from "../cart.types";
import { useCartItemRow } from "../hooks/useCartItemRow";
import { getSizeLabel } from "../lib/getSizeLabel";

type CartItemRowProps = {
  item: CartItem;
};

const QUANTITY_BUTTON_CLASS_NAME =
  "relative flex size-4 items-center justify-center rounded-sm outline-none after:absolute after:-inset-2 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40";

export function CartItemRow({ item }: CartItemRowProps) {
  const { state, functions } = useCartItemRow({ item });

  return (
    <li className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <div className="relative h-17.25 w-16.5 shrink-0 overflow-hidden">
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
          <Text weight="medium">{item.name}</Text>
          <Text size="sm" weight="medium" className="text-muted-foreground">
            {getSizeLabel(item.size)}
          </Text>
        </div>

        <Button
          size="icon"
          variant="ghost"
          aria-label={`Удалить «${item.name}» из корзины`}
          disabled={state.pending}
          onClick={functions.remove}
          className="rounded-lg text-primary hover:text-primary [&_svg:not([class*='size-'])]:size-5"
        >
          <Trash2 />
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Text weight="medium" className="tabular-nums">
          {formatPrice(item.linePrice)}
        </Text>

        <div className="flex items-center gap-4 rounded-[14px] bg-secondary px-4 py-1 text-xs leading-4 font-medium">
          <button
            type="button"
            aria-label="Уменьшить количество"
            disabled={!state.canDecrease}
            onClick={functions.decrease}
            className={QUANTITY_BUTTON_CLASS_NAME}
          >
            –
          </button>
          <span aria-live="polite" className="tabular-nums">
            {item.quantity}
          </span>
          <button
            type="button"
            aria-label="Увеличить количество"
            disabled={!state.canIncrease}
            onClick={functions.increase}
            className={QUANTITY_BUTTON_CLASS_NAME}
          >
            +
          </button>
        </div>
      </div>
    </li>
  );
}
