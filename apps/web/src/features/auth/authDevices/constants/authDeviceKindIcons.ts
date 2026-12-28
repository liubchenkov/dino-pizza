import type { Icon } from "@phosphor-icons/react";
import {
  MonitorIcon,
  DeviceMobileIcon,
  DeviceTabletIcon,
} from "@phosphor-icons/react/ssr";

import type { AuthDeviceKind } from "../authDevices.types";

export const AUTH_DEVICE_KIND_ICONS: Record<AuthDeviceKind, Icon> = {
  desktop: MonitorIcon,
  mobile: DeviceMobileIcon,
  tablet: DeviceTabletIcon,
};
