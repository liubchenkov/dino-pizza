"use client";

import { useCurrentUser } from "@/features/auth";
import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

import { getUserFullName } from "./helpers/getUserFullName";

export function useUserProfile() {
  const currentUser = useCurrentUser();
  const isHydrated = useIsHydrated();
  const user = isHydrated ? currentUser : undefined;

  return {
    state: {
      user,
      fullName: user ? getUserFullName(user) : "",
    },
  };
}
