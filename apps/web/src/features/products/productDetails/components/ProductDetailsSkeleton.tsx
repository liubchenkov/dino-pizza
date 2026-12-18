export function ProductDetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загружаем товар"
      className="grid md:h-152.5 md:grid-cols-[1fr_22rem]"
    >
      <div className="flex aspect-square items-center justify-center p-8 md:aspect-auto">
        <div className="size-full max-h-110 max-w-110 animate-pulse rounded-full bg-secondary" />
      </div>

      <div className="flex flex-col gap-4 p-6 md:pl-0">
        <div className="h-8 w-3/4 animate-pulse rounded-xl bg-secondary" />
        <div className="h-4 w-1/2 animate-pulse rounded-xl bg-secondary" />
        <div className="h-10 animate-pulse rounded-xl bg-secondary" />
        <div className="h-10 animate-pulse rounded-full bg-secondary" />
        <div className="h-10 animate-pulse rounded-full bg-secondary" />
        <div className="mt-auto h-12 animate-pulse rounded-full bg-secondary" />
      </div>
    </div>
  );
}
