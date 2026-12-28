import type { ReactNode } from "react";

type ProductGridProps = {
  children: ReactNode;
};

export function ProductGrid({ children }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5 lg:gap-y-7">
      {children}
    </div>
  );
}
