"use client";

import { Plus } from "lucide-react";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

import { useAddCartItem } from "../hooks/useAddCartItem";

type CartAddButtonProps = {
  productId: string;
  priceFrom: number;
};

export function CartAddButton({ productId, priceFrom }: CartAddButtonProps) {
  const { state, functions } = useAddCartItem();

  return (
    <Button
      variant="secondary"
      className="h-10 w-full justify-between px-6"
      pending={state.pending}
      onClick={() => functions.addItem(productId)}
    >
      от {formatPrice(priceFrom)}
      <Plus />
    </Button>
  );
}
