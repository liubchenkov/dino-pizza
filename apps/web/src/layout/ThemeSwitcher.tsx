"use client";

import { Button } from "@/shared/ui/button";

import { THEME_OPTIONS } from "./constants/themeOptions";
import { useThemeSwitcher } from "./hooks/useThemeSwitcher";

export function ThemeSwitcher() {
  const { state, functions } = useThemeSwitcher();

  return (
    <div
      role="group"
      aria-label="Тема оформления"
      className="flex items-center gap-1 rounded-full bg-card-button p-1 text-foreground"
    >
      {THEME_OPTIONS.map(({ theme, label, icon: Icon }) => (
        <Button
          key={theme}
          size="icon"
          variant={theme === state.selectedTheme ? "default" : "ghost"}
          aria-label={label}
          aria-pressed={theme === state.selectedTheme}
          onClick={() => functions.setTheme(theme)}
        >
          <Icon weight="fill" className="size-5" />
        </Button>
      ))}
    </div>
  );
}
