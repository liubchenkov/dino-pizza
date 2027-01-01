import type { ComponentProps } from "react";

import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import deliveryMap from "../assets/delivery-map.webp";
import type { UserProfileState } from "../useUserProfile";

type UserProfileAddressTileProps = ComponentProps<"button"> & {
  user: UserProfileState["user"];
};

export function UserProfileAddressTile({
  user,
  ...buttonProps
}: UserProfileAddressTileProps) {
  return (
    <button type="button" {...buttonProps} className={bentoTileVariants()}>
      <BentoTileContent
        illustration={deliveryMap}
        title="Адрес доставки"
        footer={
          user && (
            <BentoTileBadge>
              {user.address ? "Изменить" : "Указать"}
            </BentoTileBadge>
          )
        }
      />
    </button>
  );
}
