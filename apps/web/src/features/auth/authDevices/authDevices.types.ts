export type AuthDeviceKind = "desktop" | "mobile" | "tablet";

export interface AuthDevice {
  id: string;
  kind: AuthDeviceKind;
  browser: string;
  os: string;
  ip: string;
  lastUsedAt: string;
  isCurrent: boolean;
}
