import type { AuthDevice } from "../authDevices.types";

export const AUTH_DEVICES_MOCK: AuthDevice[] = [
  {
    id: "device-1",
    kind: "desktop",
    browser: "Chrome",
    os: "Windows",
    ip: "93.184.216.34",
    lastUsedAt: "2026-12-16T10:24:00.000Z",
    isCurrent: true,
  },
  {
    id: "device-2",
    kind: "mobile",
    browser: "Safari",
    os: "iOS",
    ip: "176.36.12.8",
    lastUsedAt: "2026-12-14T19:02:00.000Z",
    isCurrent: false,
  },
  {
    id: "device-3",
    kind: "tablet",
    browser: "Chrome",
    os: "Android",
    ip: "46.211.90.143",
    lastUsedAt: "2026-11-30T08:45:00.000Z",
    isCurrent: false,
  },
];
