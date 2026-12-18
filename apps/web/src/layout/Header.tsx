import type { ReactNode } from "react";

import { AuthUserMenu } from "@/features/auth";
import { ROUTES } from "@/shared/config/routes.config";
import { Container } from "@/shared/ui/container";
import { Heading } from "@/shared/ui/heading";
import { NavLink } from "@/shared/ui/nav-link";

type HeaderProps = {
  addressButton?: ReactNode;
};

export function Header({ addressButton }: HeaderProps) {
  return (
    <header>
      <Container className="flex items-center justify-between py-4">
        <Heading weight="extrabold" size={3}>
          🍕 KHRUMKO
        </Heading>

        <div className="flex items-center gap-6">
          {addressButton}
          <nav aria-label="Основная навигация" className="flex gap-6">
            <NavLink href={ROUTES.orders}>Мои заказы</NavLink>
            <NavLink href={ROUTES.profile}>Профиль</NavLink>
          </nav>
          <AuthUserMenu />
        </div>
      </Container>
    </header>
  );
}
