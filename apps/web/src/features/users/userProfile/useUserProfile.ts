"use client";

import { useCurrentUser } from "@/features/auth";

export function useUserProfile() {
  const user = useCurrentUser();

  return {
    state: {
      user,
    },
  };
}
