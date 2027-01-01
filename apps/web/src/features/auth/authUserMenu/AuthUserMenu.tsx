"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { buttonVariants } from "@/shared/ui/button";

import { AuthUserAvatar } from "./components/AuthUserAvatar";
import { AuthUserMenuSkeleton } from "./components/AuthUserMenuSkeleton";
import { useAuthUserMenu } from "./useAuthUserMenu";

export function AuthUserMenu() {
  const { state } = useAuthUserMenu();

  if (state.user === undefined) {
    return <AuthUserMenuSkeleton />;
  }

  if (state.user === null) {
    return (
      <Link
        href={ROUTES.login}
        className={buttonVariants({
          variant: "soft",
          className: "max-[23rem]:px-2.5",
        })}
      >
        Log in
      </Link>
    );
  }

  return (
    <Link
      href={ROUTES.profile}
      aria-label="Профиль"
      className="flex shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <AuthUserAvatar name={state.user.firstName} />
    </Link>
  );
}
