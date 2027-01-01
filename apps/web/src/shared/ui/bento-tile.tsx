import { cva } from "class-variance-authority";
import Image, { type StaticImageData } from "next/image";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { headingVariants } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

const bentoTileVariants = cva(
  "@container flex size-full min-h-28 min-w-0 rounded-4xl bg-secondary p-4 text-left text-foreground sm:p-6 dark:bg-card",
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
    <span className="flex min-h-44 w-full min-w-0 flex-col items-start gap-4 sm:min-h-60">
      <Image
        src={illustration}
        alt=""
        unoptimized
        className="h-14 w-auto shrink-0 object-contain sm:h-24"
      />
      <span className="flex w-full min-w-0 flex-1 flex-col items-start justify-between gap-4">
        <span className="flex w-full min-w-0 flex-col gap-1 wrap-break-word">
          <span
            className={headingVariants({
              size: 5,
              weight: "bold",
              className: "leading-6 text-balance sm:text-2xl sm:leading-7",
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
        "max-w-full rounded-full bg-card-button px-3 py-1.5 text-sm font-semibold text-foreground tabular-nums sm:px-4 sm:py-2 dark:bg-accent",
        className,
      )}
      {...props}
    />
  );
}

export { BentoTileBadge, BentoTileContent, bentoTileVariants };
