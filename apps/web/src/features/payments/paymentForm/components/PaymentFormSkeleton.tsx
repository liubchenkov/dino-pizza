export function PaymentFormSkeleton() {
  return (
    <>
      <div
        aria-hidden
        className="h-44 animate-pulse rounded-3xl bg-secondary sm:h-56"
      />
      <div
        aria-busy="true"
        aria-label="Загружаем оплату"
        className="flex animate-pulse flex-col gap-3 md:col-start-1 md:row-start-1"
      >
        <div className="h-7 w-44 rounded-full bg-secondary" />
        <div className="h-16 rounded-2xl bg-secondary" />
        <div className="h-16 rounded-2xl bg-secondary" />
        <div className="mt-3 h-13 rounded-full bg-secondary" />
      </div>
    </>
  );
}
