"use client";

import { Button } from "@/shared/ui/button";

import { useLogout } from "../hooks/useLogout";

export function LogoutButton() {
  const { state, functions } = useLogout();

  return (
    <Button
      variant="secondary"
      pending={state.pending}
      onClick={functions.logout}
    >
      Выйти
    </Button>
  );
}
