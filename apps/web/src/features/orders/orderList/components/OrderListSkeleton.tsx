const SKELETON_ORDER_COUNT = 3;

export function OrderListSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Загружаем заказы"
      className="animate-pulse divide-y divide-foreground/20"
    >
      {Array.from({ length: SKELETON_ORDER_COUNT }, (_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-4 pb-8 not-first:pt-8 sm:pb-10 sm:not-first:pt-10"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <div className="h-7 w-28 rounded-full bg-secondary" />
            <div className="h-7 w-32 rounded-full bg-secondary" />
          </div>
          <div className="h-7 w-20 shrink-0 rounded-full bg-secondary" />
        </div>
      ))}
    </div>
  );
}
