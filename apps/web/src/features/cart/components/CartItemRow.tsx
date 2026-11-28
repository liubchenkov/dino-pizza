"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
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

export function CartItemRow({ item }: CartItemRowProps) {
  const { state, functions } = useCartItemRow({ item });

  return (
    <li className="flex gap-3 py-4">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
        <Image
          src={item.img}
          alt={item.name}
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Text weight="semibold" className="truncate">
              {item.name}
            </Text>
            <Text size="sm" className="text-muted-foreground">
              {getSizeLabel(item.size)}
            </Text>
          </div>

          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={`Удалить «${item.name}» из корзины`}
            disabled={state.pending}
            onClick={functions.remove}
          >
            <Trash2 />
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              size="icon-sm"
              variant="secondary"
              aria-label="Уменьшить количество"
              disabled={!state.canDecrease}
              onClick={functions.decrease}
            >
              <Minus />
            </Button>
            <Text
              as="span"
              weight="semibold"
              aria-live="polite"
              className="w-6 text-center tabular-nums"
            >
              {item.quantity}
            </Text>
            <Button
              size="icon-sm"
              variant="secondary"
              aria-label="Увеличить количество"
              disabled={!state.canIncrease}
              onClick={functions.increase}
            >
              <Plus />
            </Button>
          </div>

          <Text as="span" weight="semibold" className="tabular-nums">
            {formatPrice(item.linePrice)}
          </Text>
        </div>
      </div>
    </li>
  );
}
