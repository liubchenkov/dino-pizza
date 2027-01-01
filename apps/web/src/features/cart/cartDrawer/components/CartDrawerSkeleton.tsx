import { CartDrawerHeader } from "./CartDrawerHeader";

const SKELETON_ITEM_COUNT = 3;

export function CartDrawerSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <CartDrawerHeader />
      <div
        role="status"
        aria-busy="true"
        aria-label="Загружаем корзину"
        className="flex animate-pulse flex-col gap-8"
      >
        {Array.from({ length: SKELETON_ITEM_COUNT }, (_, index) => (
          <div key={index} className="flex flex-col gap-4">
            <div className="flex items-start gap-4">
              <div className="h-17.25 w-16.5 shrink-0 rounded-2xl bg-secondary" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-5 w-2/3 rounded-full bg-secondary" />
                <div className="h-4 w-1/2 rounded-full bg-secondary" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="h-5 w-20 rounded-full bg-secondary" />
              <div className="h-7 w-20 rounded-full bg-secondary" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
