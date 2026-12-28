import { LeafIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { cn } from "@/shared/lib/cn";
import { formatPrice } from "@/shared/lib/formatPrice";
import { Heading } from "@/shared/ui/heading";

import type { Product } from "../productCatalog.types";
import { ProductCardImage } from "./ProductCardImage";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article>
      <Link
        href={`/product/${product.id}`}
        scroll={false}
        className="group flex h-full flex-col gap-2 rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ProductCardImage product={product} />

        <div className="flex grow flex-col items-start gap-2.5 px-1.5">
          <Heading
            as="h3"
            size={6}
            weight="bold"
            className={cn("leading-5", product.isVegetarian && "pr-5")}
          >
            {product.title}
            {product.isVegetarian && (
              <LeafIcon
                weight="fill"
                role="img"
                aria-label="Вегетарианское"
                className="-mr-5 ml-1 inline size-4 align-[-2px] text-green-600 dark:text-green-500"
              />
            )}
          </Heading>
          <span className="mt-auto rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold whitespace-nowrap tabular-nums transition-colors group-hover:bg-accent">
            от {formatPrice(product.priceFrom)}
          </span>
        </div>
      </Link>
    </article>
  );
}
