"use client";

import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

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
    <div className="flex min-w-0 items-center gap-2">
      <Text as="span" size="sm" className="truncate text-muted-foreground">
        {state.user.firstname}
      </Text>
      <Button
        variant="secondary"
        pending={state.logoutPending}
        onClick={functions.logout}
      >
        Выйти
      </Button>
    </div>
  );
}
