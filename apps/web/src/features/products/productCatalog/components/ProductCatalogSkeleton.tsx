const SKELETON_CARD_COUNT = 8;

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

      <div className="grid grid-cols-2 items-start gap-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-[repeat(4,184px)_272px] lg:[&>:nth-child(4n+1)]:col-start-1">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <div key={index} className="flex flex-col gap-3">
            <div className="h-49.5 animate-pulse rounded-[1.5rem] bg-secondary" />
            <div className="h-16 animate-pulse rounded-xl bg-secondary" />
            <div className="h-10 animate-pulse rounded-full bg-secondary" />
          </div>
        ))}
      </div>
    </div>
  );
}
