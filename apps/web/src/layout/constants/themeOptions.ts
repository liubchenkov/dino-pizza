import type { Icon } from "@phosphor-icons/react";
import { MonitorIcon, MoonStarsIcon, SunIcon } from "@phosphor-icons/react/ssr";

type ThemeOption = {
  theme: "light" | "system" | "dark";
  label: string;
  caption: string;
  icon: Icon;
};

export const THEME_OPTIONS: ThemeOption[] = [
  { theme: "light", label: "Светлая тема", caption: "Светлая", icon: SunIcon },
  {
    theme: "system",
    label: "Как в системе",
    caption: "Системная",
    icon: MonitorIcon,
  },
  {
    theme: "dark",
    label: "Тёмная тема",
    caption: "Тёмная",
    icon: MoonStarsIcon,
  },
];
