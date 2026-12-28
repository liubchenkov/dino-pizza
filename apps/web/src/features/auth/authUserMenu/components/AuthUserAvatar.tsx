import Image from "next/image";

import mascot from "@/shared/assets/mascot.svg";

type AuthUserAvatarProps = {
  name: string;
};

export function AuthUserAvatar({ name }: AuthUserAvatarProps) {
  return (
    <Image
      src={mascot}
      alt={name}
      title={name}
      width={42}
      height={42}
      className="shrink-0 rounded-full"
    />
  );
}
