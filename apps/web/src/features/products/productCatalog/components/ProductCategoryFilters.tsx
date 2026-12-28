"use client";

import { cn } from "@/shared/lib/cn";

import { productCategories } from "../helpers/productCategories";
import { useProductCategoryFilters } from "../hooks/useProductCategoryFilters";

export function ProductCategoryFilters() {
  const { state, functions, listRef } = useProductCategoryFilters();

  return (
    <nav aria-label="Категории меню" className="min-w-0 flex-1">
      <ul
        ref={listRef}
        className="flex [scrollbar-width:none] items-center overflow-x-auto scroll-smooth mask-r-from-[calc(100%-1.5rem)] pr-6 motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
      >
        {productCategories.map((category) => {
          const isActive = category.id === state.activeCategoryId;

          return (
            <li key={category.id} className="shrink-0">
              <a
                href={`#${category.id}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => functions.onCategoryClick(category.id)}
                className={cn(
                  "flex h-9 items-center rounded-full px-3.5 text-[15px] font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
                  isActive
                    ? "bg-foreground text-background"
                    : "hover:text-primary",
                )}
              >
                {category.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
