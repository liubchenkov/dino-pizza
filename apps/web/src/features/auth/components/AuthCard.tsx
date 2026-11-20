import type { ReactNode } from "react";

import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

interface AuthCardProps {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({
  title,
  description,
  footer,
  children,
}: AuthCardProps) {
  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <Heading size={3}>{title}</Heading>
        <Text size="sm" className="text-muted-foreground">
          {description}
        </Text>
      </div>
      {children}
      <Text size="sm" className="text-center text-muted-foreground">
        {footer}
      </Text>
    </div>
  );
}
