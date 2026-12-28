import { ProductGrid } from "./ProductGrid";

const SKELETON_CARD_COUNT = 10;

// Shown while the catalog loads: a heading and two rows of cards of the
// same size as the real ones, so the page does not jump when they arrive.
export function ProductCatalogSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загружаем меню"
      className="flex flex-col gap-6"
    >
      <div className="h-10 w-40 animate-pulse rounded-full bg-secondary" />

      <ProductGrid>
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <div className="aspect-square animate-pulse rounded-3xl bg-secondary" />
            <div className="h-5 w-3/4 animate-pulse rounded-full bg-secondary" />
            <div className="h-8 w-24 animate-pulse rounded-full bg-secondary" />
          </div>
        ))}
      </ProductGrid>
    </div>
  );
}
