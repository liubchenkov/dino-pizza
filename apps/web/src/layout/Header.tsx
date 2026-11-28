import { History, User } from "lucide-react";
import Image from "next/image";

import { AuthUserMenu } from "@/features/auth";
import mascotLogo from "@/shared/assets/mascot-logo.png";
import textLogo from "@/shared/assets/text-logo.png";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

export function Header() {
  return (
    <header>
      <Container className="flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <Image
            src={textLogo}
            alt="Khrumko Pizza"
            loading="eager"
            unoptimized
            className="h-13 w-auto"
          />
        </div>

        <div className="flex gap-1">
          <Button size={"icon"} variant={"secondary"}>
            <History />
          </Button>
          <Button size={"icon"} variant={"secondary"}>
            <User />
          </Button>
          <AuthUserMenu />
        </div>
      </Container>
    </header>
  );
}
