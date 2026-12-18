import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

type AuthDeviceGroupProps = {
  title: string;
  children: ReactNode;
};

export function AuthDeviceGroup({ title, children }: AuthDeviceGroupProps) {
  return (
    <div className="flex flex-col gap-2">
      <Text
        as="h3"
        size="sm"
        weight="medium"
        className="px-1 text-muted-foreground"
      >
        {title}
      </Text>
      {children}
    </div>
  );
}
