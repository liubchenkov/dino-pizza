"use client";

import { useCurrentUser } from "@/features/auth";

import { getUserFullName } from "./helpers/getUserFullName";

export function useUserProfileCard() {
  const user = useCurrentUser();

  return {
    state: {
      user,
      fullName: user ? getUserFullName(user) : "",
    },
  };
}
