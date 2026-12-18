import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";

const headingVariants = cva("tracking-tight", {
  variants: {
    size: {
      1: "text-4xl",
      2: "text-3xl",
      3: "text-2xl",
      4: "text-xl",
      5: "text-lg",
      6: "text-base",
    },
    weight: {
      regular: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
      extrabold: "font-extrabold",
    },
  },
  defaultVariants: {
    size: 1,
    weight: "semibold",
  },
});

type HeadingSize = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingWeight = "regular" | "medium" | "semibold" | "bold" | "extrabold";

type HeadingProps = {
  size?: HeadingSize;
  weight?: HeadingWeight;
  as?: `h${HeadingSize}`;
} & Omit<ComponentProps<"h1">, "as">;

function Heading({ size = 1, weight, as, className, ...props }: HeadingProps) {
  const Component = as ?? (`h${size}` as const);

  return (
    <Component
      data-slot="heading"
      className={cn(headingVariants({ size, weight }), className)}
      {...props}
    />
  );
}

export { Heading, headingVariants };
