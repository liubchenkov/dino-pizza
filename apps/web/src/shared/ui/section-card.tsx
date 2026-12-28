import type { ReactNode } from "react";

import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

type SectionCardProps = {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
};

export function SectionCard({
  title,
  description,
  action,
  children,
}: SectionCardProps) {
  return (
    <section className="flex flex-col gap-6 rounded-3xl bg-secondary p-6 dark:bg-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading
            as="h2"
            size={3}
            weight="bold"
            className="leading-8 tracking-[0.12px]"
          >
            {title}
          </Heading>
          <Text size="sm" weight="medium" className="text-muted-foreground">
            {description}
          </Text>
        </div>
        {action}
      </div>

      {children}
    </section>
  );
}
