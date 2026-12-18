import { type LucideIcon, Monitor, Smartphone, Tablet } from "lucide-react";

import type { AuthDeviceKind } from "../authDevices.types";

export const AUTH_DEVICE_KIND_ICONS: Record<AuthDeviceKind, LucideIcon> = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
};
