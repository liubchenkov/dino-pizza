import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ElementType } from "react";

import { cn } from "@/shared/lib/cn";

const textVariants = cva("", {
  variants: {
    size: {
      lg: "text-lg",
      base: "text-base",
      sm: "text-sm",
    },
    weight: {
      normal: "font-normal",
      semimedium: "font-semimedium",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: {
    size: "base",
    weight: "normal",
  },
});

type TextProps<T extends ElementType> = {
  as?: T;
} & VariantProps<typeof textVariants> &
  Omit<ComponentProps<T>, "as">;

function Text<T extends ElementType = "p">({
  as,
  size,
  weight,
  className,
  ...props
}: TextProps<T>) {
  const Component: ElementType = as ?? "p";

  return (
    <Component
      data-slot="text"
      className={cn(textVariants({ size, weight }), className)}
      {...props}
    />
  );
}

export { Text, textVariants };
