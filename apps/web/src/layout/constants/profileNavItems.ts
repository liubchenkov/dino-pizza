import { MonitorSmartphone, UserRound } from "lucide-react";

import { ROUTES } from "@/shared/config/routes.config";

export const PROFILE_NAV_ITEMS = [
  { href: ROUTES.profile, label: "Личные данные", icon: UserRound },
  { href: ROUTES.profileDevices, label: "Устройства", icon: MonitorSmartphone },
] as const;
