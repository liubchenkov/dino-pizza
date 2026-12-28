import Image from "next/image";

import { cn } from "@/shared/lib/cn";

import type { Product } from "../productCatalog.types";

type ProductCardImageProps = {
  product: Product;
};

export function ProductCardImage({ product }: ProductCardImageProps) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-3xl bg-secondary">
      <div
        className={cn(
          "absolute aspect-square transition-transform duration-300 ease-out group-hover:scale-104 motion-reduce:transition-none",
          product.isPizza ? "-top-[37%] left-[6%] w-[130%]" : "inset-[8%]",
        )}
      >
        <Image
          src={product.imageUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 768px) 30vw, (min-width: 640px) 40vw, 60vw"
          className="object-contain"
        />
      </div>

      {product.badge && (
        <span className="absolute top-2 left-2 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-soft-foreground">
          {product.badge}
        </span>
      )}
    </div>
  );
}
