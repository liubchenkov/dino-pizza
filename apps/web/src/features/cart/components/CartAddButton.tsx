"use client";

import { Plus } from "lucide-react";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

import { useAddCartItem } from "../hooks/useAddCartItem";

type CartAddButtonProps = {
  productId: string;
  /** In grosze. */
  priceFrom: number;
};

// The markup must not depend on the user: the server renders it without one,
// and React does not patch attributes that differ at hydration.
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
