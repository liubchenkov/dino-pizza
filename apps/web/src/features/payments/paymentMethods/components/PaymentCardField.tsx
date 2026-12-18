import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

type PaymentCardFieldProps = {
  label: string;
  children: ReactNode;
};

export function PaymentCardField({ label, children }: PaymentCardFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <Text as="span" size="sm" weight="medium">
        {label}
      </Text>
      {children}
    </div>
  );
}
