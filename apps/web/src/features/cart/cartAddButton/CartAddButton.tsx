"use client";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

import { useAddCartItem } from "./useAddCartItem";

type CartAddButtonProps = {
  variantId: string;
  price: number;
  onAdded?: () => void;
};

export function CartAddButton({
  variantId,
  price,
  onAdded,
}: CartAddButtonProps) {
  const { state, functions } = useAddCartItem({ onAdded });

  return (
    <Button
      className="h-12 w-full px-6 font-semibold"
      pending={state.pending}
      onClick={() => functions.addItem(variantId)}
    >
      Добавить за {formatPrice(price)}
    </Button>
  );
}
