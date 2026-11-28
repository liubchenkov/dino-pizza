"use client";

import { useCurrentUser } from "../hooks/useCurrentUser";
import { useLogout } from "../hooks/useLogout";

export function useAuthUserMenu() {
  const user = useCurrentUser();
  const logout = useLogout();

  return {
    state: {
      user,
      logoutPending: logout.state.pending,
    },
    functions: {
      logout: logout.functions.logout,
    },
  };
}
