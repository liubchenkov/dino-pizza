"use client";

import { LogOut } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { useLogout } from "../hooks/useLogout";

export function AuthLogoutButton() {
  const { state, functions } = useLogout();

  return (
    <Button
      variant="ghost"
      pending={state.pending}
      onClick={functions.logout}
      className="h-12 w-full justify-start gap-3 rounded-2xl px-4 text-base text-muted-foreground hover:bg-background hover:text-destructive [&_svg:not([class*='size-'])]:size-5"
    >
      <LogOut />
      Выйти
    </Button>
  );
}
