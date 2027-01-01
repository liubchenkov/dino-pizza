const SKELETON_ITEM_COUNT = 2;

export function CheckoutFormSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Загружаем заказ"
      className="grid animate-pulse items-start gap-10 lg:grid-cols-[minmax(0,560px)_372px] lg:justify-between"
    >
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-8">
          {Array.from({ length: SKELETON_ITEM_COUNT }, (_, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="h-17.25 w-16.5 shrink-0 rounded-2xl bg-secondary" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-5 w-2/3 rounded-full bg-secondary" />
                <div className="h-4 w-1/3 rounded-full bg-secondary" />
              </div>
              <div className="h-5 w-20 shrink-0 rounded-full bg-secondary" />
            </div>
          ))}
        </div>
        <div className="h-10 w-60 max-w-full rounded-full bg-secondary" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="h-8 w-24 rounded-full bg-secondary" />
        <div className="h-5 rounded-full bg-secondary" />
        <div className="h-5 rounded-full bg-secondary" />
        <div className="mt-4 h-7 rounded-full bg-secondary" />
        <div className="h-13 rounded-full bg-secondary" />
      </div>
    </div>
  );
}
