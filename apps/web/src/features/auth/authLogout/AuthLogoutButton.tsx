"use client";

import { SignOutIcon } from "@phosphor-icons/react/ssr";

import { Button } from "@/shared/ui/button";

import { useLogout } from "../hooks/useLogout";

export function AuthLogoutButton() {
  const { state, functions } = useLogout();

  return (
    <Button
      variant="ghost"
      pending={state.pending}
      onClick={functions.logout}
      className="text-muted-foreground hover:text-destructive"
    >
      <SignOutIcon weight="fill" />
      Выйти
    </Button>
  );
}
