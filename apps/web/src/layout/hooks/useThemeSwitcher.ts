"use client";

import { useTheme } from "next-themes";

import { useIsHydrated } from "@/shared/hooks/useIsHydrated";

export function useThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const isHydrated = useIsHydrated();

  return {
    state: { selectedTheme: isHydrated ? theme : undefined },
    functions: { setTheme },
  };
}
