"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { Button, buttonVariants } from "@/shared/ui/button";

import { AuthUserAvatar } from "./components/AuthUserAvatar";
import { useAuthUserMenu } from "./useAuthUserMenu";

export function AuthUserMenu() {
  const { state, functions } = useAuthUserMenu();

  if (state.user === undefined) {
    return <div aria-hidden className="h-8 w-20" />;
  }

  if (state.user === null) {
    return (
      <Link href={ROUTES.login} className={buttonVariants({ variant: "soft" })}>
        Log in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <AuthUserAvatar name={state.user.firstname} />
    </div>
  );
}
