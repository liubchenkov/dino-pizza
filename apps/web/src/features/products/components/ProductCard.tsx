import { Flame, Plus, Sparkles } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { formatPrice } from "@/shared/lib/formatPrice";
import { Button } from "@/shared/ui/button";

import type {
  Product,
  ProductActionRenderer,
  ProductIcon,
} from "../products.types";

const iconComponents = {
  flame: (
    <Flame className="size-6 fill-red-600 text-red-600" strokeWidth={1.5} />
  ),
  sparkles: (
    <Sparkles
      className="size-6 fill-green-600 text-green-600"
      strokeWidth={1.5}
    />
  ),
} satisfies Record<ProductIcon, ReactNode>;

type ProductCardProps = {
  product: Product;
  /** Without it the card shows a price button that does nothing. */
  renderAction?: ProductActionRenderer;
};

export function ProductCard({ product, renderAction }: ProductCardProps) {
  return (
    <article className="flex flex-col items-center gap-3">
      <div className="relative flex h-49.5 w-full items-end rounded-[1.5rem] bg-secondary">
        <div className="relative h-48 flex-1 overflow-hidden">
          {/* The photo is slightly larger than its box, as in the mockup. */}
          <div className="absolute top-0 left-0 h-[101.41%] w-[106.02%]">
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              sizes="196px"
              className="object-cover"
            />
          </div>
        </div>

        {product.badge && (
          <span className="absolute top-2 left-2 flex min-h-6 items-center rounded-full bg-primary px-4 py-2 text-xs font-bold tracking-[0.18px] text-primary-foreground">
            {product.badge}
          </span>
        )}

        {product.icon && (
          <span className="absolute top-3.5 right-2">
            {iconComponents[product.icon]}
          </span>
        )}
      </div>

      <h3 className="line-clamp-2 h-16 w-full text-xl font-bold tracking-[0.1px]">
        {product.title}
      </h3>

      {renderAction ? (
        renderAction(product)
      ) : (
        <Button
          variant="secondary"
          className="h-10 w-full justify-between px-6"
        >
          от {formatPrice(product.priceFrom)}
          <Plus />
        </Button>
      )}
    </article>
  );
}
