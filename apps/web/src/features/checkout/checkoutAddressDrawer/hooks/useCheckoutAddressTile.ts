"use client";

import { useCurrentUser } from "@/features/auth";
import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

export function useCheckoutAddressTile() {
  const currentUser = useCurrentUser();
  const isHydrated = useIsHydrated();
  const user = isHydrated ? currentUser : undefined;

  return {
    state: {
      user,
      savedAddress: user?.address,
    },
  };
}
