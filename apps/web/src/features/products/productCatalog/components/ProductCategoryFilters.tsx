"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/cn";
import { buttonVariants } from "@/shared/ui/button";

import { productCategories } from "../helpers/productCategories";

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
                  buttonVariants({ variant: "secondary" }),
                  "h-11 px-4 font-semibold tracking-[0.3px]",
                  isActive &&
                    "bg-foreground text-background hover:bg-foreground",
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
