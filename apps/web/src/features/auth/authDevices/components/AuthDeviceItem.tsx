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
    <li className="flex items-center gap-3 py-4 sm:gap-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary sm:size-12">
        <DeviceIcon weight="fill" aria-hidden className="size-5.5" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col wrap-anywhere">
        <Text weight="semibold">
          {device.browser} · {device.os}
        </Text>
        <Text
          size="sm"
          weight="medium"
          className="flex flex-col text-muted-foreground sm:flex-row sm:gap-1"
        >
          {device.isCurrent ? (
            <span className="text-primary">Активен сейчас</span>
          ) : (
            <time dateTime={device.lastUsedAt}>
              {formatDeviceLastUsed(new Date(device.lastUsedAt))}
            </time>
          )}
          <span aria-hidden className="hidden sm:inline">
            ·
          </span>
          <span>{device.ip}</span>
        </Text>
      </div>

      {action}
    </li>
  );
}
