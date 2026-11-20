import { ShoppingBasket } from "lucide-react";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

type CartButtonProps = {
  /** Cart total in grosze. */
  total: number;
};

export function CartButton({ total }: CartButtonProps) {
  return (
    <Button className="h-13 gap-2 px-6">
      <ShoppingBasket />
      {formatPrice(total)}
    </Button>
  );
}
