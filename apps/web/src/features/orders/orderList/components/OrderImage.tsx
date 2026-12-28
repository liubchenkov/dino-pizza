import type { OrderItemResponse } from "@dino-pizza/types";
import { PizzaIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";

type OrderImageProps = { item: OrderItemResponse; small?: boolean };

export function OrderImage({ item, small }: OrderImageProps) {
  return (
    <span
      className={
        small
          ? "relative size-9 shrink-0"
          : "relative size-14 shrink-0 sm:size-17"
      }
    >
      {item.img ? (
        <Image
          src={item.img}
          alt=""
          fill
          sizes={small ? "36px" : "68px"}
          className="object-contain"
        />
      ) : (
        <PizzaIcon
          aria-hidden
          className="size-full p-2 text-muted-foreground"
        />
      )}
    </span>
  );
}
