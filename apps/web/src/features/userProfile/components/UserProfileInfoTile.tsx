import type { ComponentProps } from "react";

import mascot from "@/shared/assets/mascot.svg";
import {
  BentoTileBadge,
  BentoTileContent,
  bentoTileVariants,
} from "@/shared/ui/bento-tile";

import { getUserFullName } from "../helpers/getUserFullName";
import type { User } from "../userProfile.types";
import { UserProfileContacts } from "./UserProfileContacts";

type UserProfileInfoTileProps = ComponentProps<"button"> & {
  user: User;
};

export function UserProfileInfoTile({
  user,
  ...buttonProps
}: UserProfileInfoTileProps) {
  return (
    <button type="button" {...buttonProps} className={bentoTileVariants()}>
      <BentoTileContent
        illustration={mascot}
        title={getUserFullName(user)}
        description={<UserProfileContacts user={user} />}
        footer={<BentoTileBadge>Изменить</BentoTileBadge>}
      />
    </button>
  );
}
