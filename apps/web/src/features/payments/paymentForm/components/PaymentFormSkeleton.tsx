import { Heading } from "@/shared/ui/heading";

const skeletonBlockClassName = "animate-pulse bg-secondary";

export function PaymentFormSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загружаем оплату"
      className="mx-auto flex w-full max-w-[418px] flex-col gap-6"
    >
      <Heading as="h1" size={3} weight="bold">
        Оплата покупки
      </Heading>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className={`h-4 w-28 rounded-full ${skeletonBlockClassName}`} />
          <div className={`h-6 w-20 rounded-full ${skeletonBlockClassName}`} />
        </div>
        <div className="flex flex-col gap-1">
          <div className={`h-4 w-16 rounded-full ${skeletonBlockClassName}`} />
          <div className={`h-8 w-32 rounded-full ${skeletonBlockClassName}`} />
        </div>
        <div className="flex flex-col gap-1">
          <div className={`h-4 w-24 rounded-full ${skeletonBlockClassName}`} />
          <div
            className={`h-6 w-full rounded-full ${skeletonBlockClassName}`}
          />
        </div>
      </div>

      <div className={`h-13 rounded-full ${skeletonBlockClassName}`} />

      <div className="grid grid-cols-2 gap-3">
        <div className={`h-20 rounded-2xl ${skeletonBlockClassName}`} />
        <div className={`h-20 rounded-2xl ${skeletonBlockClassName}`} />
      </div>

      <div className={`h-50 rounded-3xl ${skeletonBlockClassName}`} />

      <div className={`h-5 w-64 rounded-full ${skeletonBlockClassName}`} />

      <div className={`h-13 rounded-full ${skeletonBlockClassName}`} />
    </div>
  );
}
