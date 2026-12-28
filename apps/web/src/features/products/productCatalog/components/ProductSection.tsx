import { Heading } from "@/shared/ui/heading";

import type { ProductCategory } from "../productCatalog.types";
import { ProductCard } from "./ProductCard";
import { ProductGrid } from "./ProductGrid";
import { ProductPromoCard } from "./ProductPromoCard";

type ProductSectionProps = {
  category: ProductCategory;
};

export function ProductSection({ category }: ProductSectionProps) {
  return (
    <section id={category.id} className="flex scroll-mt-24 flex-col gap-6">
      <Heading
        as="h2"
        size={2}
        weight="bold"
        className="text-[32px] leading-10 tracking-normal"
      >
        {category.title}
      </Heading>

      <ProductGrid>
        {category.items.map((product) =>
          product.isPromo ? (
            <ProductPromoCard key={product.id} product={product} />
          ) : (
            <ProductCard key={product.id} product={product} />
          ),
        )}
      </ProductGrid>
    </section>
  );
}
