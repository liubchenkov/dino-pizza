import { Heading } from "@/shared/ui/heading";

import type { ProductCategory } from "../productCatalog.types";
import { ProductCard } from "./ProductCard";
import { ProductPromoCard } from "./ProductPromoCard";

type ProductSectionProps = {
  category: ProductCategory;
};

export function ProductSection({ category }: ProductSectionProps) {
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

      <div className="grid grid-cols-2 items-start gap-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-[repeat(4,184px)_272px] lg:[&>article:nth-of-type(4n+1)]:col-start-1">
        {category.items.map((product) =>
          product.isPromo ? (
            <ProductPromoCard key={product.id} product={product} />
          ) : (
            <ProductCard key={product.id} product={product} />
          ),
        )}
      </div>
    </section>
  );
}
