"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/cn";

import { productCategories } from "../lib/productCategories";

export function ProductCategoryFilters() {
  const [activeCategoryId, setActiveCategoryId] = useState(
    productCategories[0]?.id,
  );

  return (
    <nav aria-label="Категории меню">
      <ul className="flex flex-wrap items-center gap-2">
        {productCategories.map((category) => {
          const isActive = category.id === activeCategoryId;

          return (
            <li key={category.id}>
              <a
                href={`#${category.id}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveCategoryId(category.id)}
                className={cn(
                  "flex min-h-3 items-center rounded-full px-4 py-3 text-sm font-bold tracking-[0.3px] transition-colors",
                  isActive
                    ? "bg-foreground text-background"
                    : "bg-secondary text-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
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
