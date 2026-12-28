import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import devices from "../assets/devices.svg";

export function AuthDevicesTile() {
  return (
    <Link href={ROUTES.profileDevices} className={bentoTileVariants()}>
      <BentoTileContent
        illustration={devices}
        title="Устройства"
        footer={<BentoTileBadge>Управлять</BentoTileBadge>}
      />
    </Link>
  );
}
