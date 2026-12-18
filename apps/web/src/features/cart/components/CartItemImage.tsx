import Image from "next/image";

import type { CartItem } from "../cart.types";

type CartItemImageProps = {
  item: CartItem;
};

export function CartItemImage({ item }: CartItemImageProps) {
  return (
    <div className="h-17.25 w-16.5 shrink-0 p-0.5">
      <div className="relative size-full">
        <Image
          src={item.img}
          alt={item.name}
          fill
          sizes="66px"
          className="object-contain"
        />
      </div>
    </div>
  );
}
