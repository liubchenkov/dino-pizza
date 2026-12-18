import type { ReactNode } from "react";

import { Text } from "@/shared/ui/text";

import type { AuthDevice } from "../authDevices.types";
import { AUTH_DEVICE_KIND_ICONS } from "../constants/authDeviceKindIcons";
import { formatDeviceLastUsed } from "../helpers/formatDeviceLastUsed";

type AuthDeviceItemProps = {
  device: AuthDevice;
  action: ReactNode;
};

export function AuthDeviceItem({ device, action }: AuthDeviceItemProps) {
  const DeviceIcon = AUTH_DEVICE_KIND_ICONS[device.kind];

  return (
    <li className="flex items-center gap-4 rounded-2xl bg-background p-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary">
        <DeviceIcon aria-hidden className="size-5.5" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <Text weight="medium" className="truncate">
          {device.browser} · {device.os}
        </Text>
        <Text
          size="sm"
          weight="medium"
          className="truncate text-muted-foreground"
        >
          {device.isCurrent ? (
            <span className="text-primary">Активен сейчас</span>
          ) : (
            <time dateTime={device.lastUsedAt}>
              {formatDeviceLastUsed(new Date(device.lastUsedAt))}
            </time>
          )}
          {" · "}
          {device.ip}
        </Text>
      </div>

      {action}
    </li>
  );
}
