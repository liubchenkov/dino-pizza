"use client";

import { CheckIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";

import { cn } from "@/shared/lib/cn";
import { bentoTileVariants } from "@/shared/ui/bento-tile";
import { Heading } from "@/shared/ui/heading";

import day from "./assets/theme-day.svg";
import night from "./assets/theme-night.svg";
import { THEME_OPTIONS } from "./constants/themeOptions";
import { useThemeSwitcher } from "./hooks/useThemeSwitcher";

export function ThemeTile() {
  const { state, functions } = useThemeSwitcher();

  return (
    <div
      className={bentoTileVariants({
        interactive: false,
        className: "flex-col justify-center",
      })}
    >
      <div className="flex flex-col gap-3 @[26rem]:flex-row @[26rem]:items-center @[26rem]:gap-5">
        <Heading
          as="h2"
          size={6}
          weight="bold"
          className="leading-5 @[26rem]:w-min"
        >
          Тема оформления
        </Heading>
        <div
          role="group"
          aria-label="Тема оформления"
          className="grid flex-1 grid-cols-3 gap-3"
        >
          {THEME_OPTIONS.map(({ theme, caption }) => {
            const isSelected = theme === state.selectedTheme;

            return (
              <button
                key={theme}
                type="button"
                aria-pressed={isSelected}
                onClick={() => functions.setTheme(theme)}
                className="flex min-w-0 flex-col gap-1.5 rounded-xl text-sm leading-4 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-4 focus-visible:ring-offset-secondary"
              >
                <span
                  className={cn(
                    "relative aspect-[5/2] min-h-12 w-full overflow-hidden rounded-xl @[20rem]:min-h-14",
                    isSelected &&
                      "ring-2 ring-primary ring-offset-2 ring-offset-secondary",
                  )}
                >
                  <Image
                    src={theme === "dark" ? night : day}
                    fill
                    alt=""
                    unoptimized
                    className="object-cover"
                  />
                  {theme === "system" && (
                    <Image
                      src={night}
                      fill
                      alt=""
                      unoptimized
                      className="object-cover [clip-path:polygon(55%_0,100%_0,100%_100%,45%_100%)]"
                    />
                  )}
                  {isSelected && (
                    <span className="absolute right-1 bottom-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <CheckIcon weight="bold" className="size-3" />
                    </span>
                  )}
                </span>
                <span className="self-center">{caption}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
