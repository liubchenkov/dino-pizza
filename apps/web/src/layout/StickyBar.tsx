import type { ReactNode } from "react";

import { Container } from "@/shared/ui/container";

type StickyBarProps = {
  children: ReactNode;
};

export function StickyBar({ children }: StickyBarProps) {
  return (
    <div data-slot="sticky-bar" className="sticky top-0 z-30 bg-background">
      <Container className="flex items-center gap-3 py-3">{children}</Container>
    </div>
  );
}
