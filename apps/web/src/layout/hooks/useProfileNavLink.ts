"use client";

import type { Route } from "next";
import { usePathname } from "next/navigation";

interface UseProfileNavLinkParams {
  href: Route;
}

export function useProfileNavLink({ href }: UseProfileNavLinkParams) {
  const pathname = usePathname();

  return {
    state: {
      isActive: pathname === href,
    },
  };
}
