import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/shared/lib/formatPrice";
import { buttonVariants } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";

import mockPizza from "../assets/mock-pizza.png";
import type { Product } from "../productCatalog.types";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article>
      <Link
        href={`/product/${product.id}`}
        scroll={false}
        className="flex flex-col items-center gap-3 rounded-[1.5rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="relative flex h-49.5 w-full items-end rounded-[1.5rem]">
          <div className="relative size-48.5 shrink-0">
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              sizes="194px"
              className="object-contain"
            />
          </div>
        </div>
        <Heading
          as="h3"
          size={4}
          weight="bold"
          className="h-16 w-full text-center tracking-[0.1px]"
        >
          {product.title}
        </Heading>
        <span
          className={buttonVariants({
            variant: "secondary",
            className: "font-semibold",
          })}
        >
          от {formatPrice(product.priceFrom)}
        </span>
      </Link>
    </article>
  );
}
