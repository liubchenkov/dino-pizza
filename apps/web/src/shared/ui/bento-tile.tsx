import { cva } from "class-variance-authority";
import Image, { type StaticImageData } from "next/image";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { headingVariants } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

const bentoTileVariants = cva(
  "@container flex size-full min-h-28 min-w-0 rounded-3xl bg-secondary p-3 text-left text-foreground sm:p-4 dark:bg-card",
  {
    variants: {
      interactive: {
        true: "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        false: "",
      },
    },
    defaultVariants: {
      interactive: true,
    },
  },
);

type BentoTileContentProps = {
  illustration: StaticImageData;
  title: string;
  description?: ReactNode;
  footer?: ReactNode;
};

function BentoTileContent({
  illustration,
  title,
  description,
  footer,
}: BentoTileContentProps) {
  return (
    <span className="flex w-full min-w-0 flex-col items-start justify-between gap-2 @[12rem]:flex-row-reverse @[12rem]:items-center">
      <Image
        src={illustration}
        alt=""
        unoptimized
        className="h-11 w-auto shrink-0 object-contain @[12rem]:h-20 @[12rem]:w-1/3 @[12rem]:max-w-28"
      />
      <span className="flex w-full min-w-0 flex-col items-start justify-between gap-2 @[12rem]:self-stretch">
        <span className="flex w-full min-w-0 flex-col gap-0.5 wrap-anywhere">
          <span
            className={headingVariants({
              size: 6,
              weight: "bold",
              className: "leading-5 text-balance",
            })}
          >
            {title}
          </span>
          {description && (
            <Text
              as="span"
              size="sm"
              weight="medium"
              className="leading-4.5 text-muted-foreground"
            >
              {description}
            </Text>
          )}
        </span>
        {footer}
      </span>
    </span>
  );
}

function BentoTileBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="bento-tile-badge"
      className={cn(
        "max-w-full rounded-full bg-card-button px-2.5 py-1 text-sm font-semibold text-foreground tabular-nums @max-[7.5rem]:px-2 @max-[7.5rem]:text-xs @[15rem]:px-3 dark:bg-accent",
        className,
      )}
      {...props}
    />
  );
}

export { BentoTileBadge, BentoTileContent, bentoTileVariants };
