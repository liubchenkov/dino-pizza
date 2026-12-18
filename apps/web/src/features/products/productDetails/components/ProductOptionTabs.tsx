"use client";

import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs";

import type { ProductOption } from "../productDetails.types";

type ProductOptionTabsProps = {
  label: string;
  options: ProductOption[];
  value: string | null;
  onValueChange: (value: string) => void;
};

export function ProductOptionTabs({
  label,
  options,
  value,
  onValueChange,
}: ProductOptionTabsProps) {
  return (
    <Tabs value={value} onValueChange={onValueChange}>
      <TabsList aria-label={label} className="h-10 w-full rounded-full p-1">
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            disabled={!option.isAvailable}
            className="rounded-full"
          >
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
