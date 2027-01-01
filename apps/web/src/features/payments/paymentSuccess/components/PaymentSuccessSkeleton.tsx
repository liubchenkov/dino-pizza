const SKELETON_ITEM_COUNT = 2;

export function PaymentSuccessSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Загружаем заказ"
      className="flex w-full max-w-82 animate-pulse flex-col gap-8"
    >
      {Array.from({ length: SKELETON_ITEM_COUNT }, (_, index) => (
        <div key={index} className="flex items-start gap-4">
          <div className="h-17.25 w-16.5 shrink-0 rounded-2xl bg-secondary" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-5 w-20 rounded-full bg-secondary" />
            <div className="h-5 w-3/4 rounded-full bg-secondary" />
            <div className="h-4 w-1/2 rounded-full bg-secondary" />
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-4">
        <div className="h-14 w-28 rounded-2xl bg-secondary" />
        <div className="h-12 rounded-2xl bg-secondary" />
        <div className="h-12 w-1/2 rounded-2xl bg-secondary" />
      </div>
    </div>
  );
}
