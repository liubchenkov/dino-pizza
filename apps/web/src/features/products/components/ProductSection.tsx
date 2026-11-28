import type { ReactNode } from "react";

import { Heading } from "@/shared/ui/heading";

import type { ProductActionRenderer, ProductCategory } from "../products.types";
import { ProductCard } from "./ProductCard";
import { ProductPromoCard } from "./ProductPromoCard";

type ProductSectionProps = {
  category: ProductCategory;
  /** Placed in the extra right column, next to the first row of cards. */
  aside?: ReactNode;
  renderProductAction?: ProductActionRenderer;
};

export function ProductSection({
  category,
  aside,
  renderProductAction,
}: ProductSectionProps) {
  return (
    <section id={category.id} className="flex scroll-mt-6 flex-col gap-6">
      <Heading
        as="h2"
        size={2}
        weight="bold"
        className="text-[32px] leading-10 tracking-normal"
      >
        {category.title}
      </Heading>

      {/* lg: 4 card columns + the aside column. Every 4th card starts a new
          row in column 1, so cards never flow into the aside column.
          nth-of-type counts only the cards (<article>), not the aside
          (<div>): with nth-child the aside itself was caught by 4n+1
          whenever it came right after 4n cards, and moved to column 1. */}
      <div className="grid grid-cols-2 items-start gap-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-[repeat(4,184px)_272px] lg:[&>article:nth-of-type(4n+1)]:col-start-1">
        {category.items.map((product) =>
          product.isPromo ? (
            <ProductPromoCard key={product.id} product={product} />
          ) : (
            <ProductCard
              key={product.id}
              product={product}
              renderAction={renderProductAction}
            />
          ),
        )}

        {aside && (
          <div className="col-span-full row-start-1 lg:col-span-1 lg:col-start-5">
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}
