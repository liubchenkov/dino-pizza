"use client";

import { Button } from "@/shared/ui/button";

import { useLogout } from "../hooks/useLogout";

export function AuthLogoutButton() {
  const { state, functions } = useLogout();

  return (
    <Button
      variant="destructive"
      pending={state.pending}
      onClick={functions.logout}
      className="max-md:h-13 max-md:w-full max-md:px-6"
    >
      Выйти
    </Button>
  );
}
