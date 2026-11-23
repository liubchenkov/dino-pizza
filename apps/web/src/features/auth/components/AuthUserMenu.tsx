"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { ROUTES } from "@/shared/config/routes.config";
import { buttonVariants } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text";

import { AUTH_QUERIES } from "../auth.queries";
import { LogoutButton } from "./LogoutButton";

export function AuthUserMenu() {
  const { data: user } = useQuery(AUTH_QUERIES.me());

  if (!user) {
    return (
      <Link href={ROUTES.login} className={buttonVariants({ variant: "soft" })}>
        Log in
      </Link>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Text as="span" size="sm" className="truncate text-muted-foreground">
        {user.firstname}
      </Text>
      <LogoutButton />
    </div>
  );
}
