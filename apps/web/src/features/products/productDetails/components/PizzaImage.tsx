import Image from "next/image";

import { cn } from "@/shared/lib/cn";

import pizzaSizeRings from "../assets/pizza-size-rings.svg";
import { PIZZA_SCALE_BY_SIZE } from "../productDetails.constants";

type PizzaImageProps = {
  src: string;
  alt: string;
  size: string;
};

export function PizzaImage({ src, alt, size }: PizzaImageProps) {
  return (
    <div className="flex size-full items-center justify-center p-8">
      <div className="relative aspect-square w-full max-w-112.5">
        <Image src={pizzaSizeRings} alt="" className="size-full" />
        <div
          className={cn(
            "absolute inset-0 transition-transform duration-300 ease-out motion-reduce:transition-none",
            PIZZA_SCALE_BY_SIZE[size],
          )}
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 768px) 450px, 100vw"
            className="translate-x-[2%] translate-y-[2%] object-contain"
          />
        </div>
      </div>
    </div>
  );
}
