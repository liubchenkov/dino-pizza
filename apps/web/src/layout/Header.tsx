import Image from "next/image";
import type { ReactNode } from "react";

import { AuthUserMenu } from "@/features/auth";
import dinoLogo from "@/shared/assets/dino-logo.png";
import { Container } from "@/shared/ui/container";
import { Heading } from "@/shared/ui/heading";

type HeaderProps = {
  addressButton?: ReactNode;
};

export function Header({ addressButton }: HeaderProps) {
  return (
    <header>
      <Container className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 pt-4 pb-1 max-sm:px-4 min-[29rem]:grid-cols-[7rem_minmax(0,1fr)_7rem]">
        <Heading
          weight="extrabold"
          size={3}
          className="flex min-w-[42px] items-center gap-1.5"
          aria-label="Dino"
        >
          <Image src={dinoLogo} alt="" width={42} height={42} />
          <span className="hidden min-[29rem]:inline">DINO</span>
        </Heading>

        <div className="flex min-w-0 justify-center">{addressButton}</div>
        <div className="flex justify-end">
          <AuthUserMenu />
        </div>
      </Container>
    </header>
  );
}
