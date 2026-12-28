"use client";

import { PencilSimpleIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";

import mascot from "@/shared/assets/mascot.svg";
import pizzaPattern from "@/shared/assets/pizza-pattern.svg";
import { bentoTileVariants } from "@/shared/ui/bento-tile";
import { headingVariants } from "@/shared/ui/heading";

import { UserProfileContacts } from "./components/UserProfileContacts";
import { UserProfileEditDrawer } from "./components/UserProfileEditDrawer";
import { useUserProfile } from "./useUserProfile";

export function UserProfile() {
  const { state } = useUserProfile();

  if (!state.user) {
    return (
      <div aria-hidden className={bentoTileVariants({ interactive: false })} />
    );
  }

  return (
    <UserProfileEditDrawer
      user={state.user}
      trigger={
        <button
          type="button"
          className={bentoTileVariants({
            className:
              "relative isolate items-center gap-3 overflow-hidden sm:gap-4",
          })}
        >
          <Image
            src={pizzaPattern}
            alt=""
            unoptimized
            className="absolute inset-y-0 right-0 -z-10 h-full w-1/4 mask-l-from-40% object-cover object-right opacity-20 @[20rem]:w-1/3 @[32rem]:w-1/2"
          />
          <Image
            src={mascot}
            alt=""
            className="size-14 shrink-0 rounded-full @[20rem]:size-16 @[26rem]:size-20"
          />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span
              className={headingVariants({
                size: 4,
                weight: "bold",
                className: "leading-6 wrap-anywhere",
              })}
            >
              {state.fullName}
            </span>
            <span className="text-sm leading-5 font-medium text-muted-foreground">
              <UserProfileContacts user={state.user} />
            </span>
          </span>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card-button dark:bg-accent">
            <PencilSimpleIcon aria-hidden weight="fill" className="size-5" />
            <span className="sr-only">Изменить данные</span>
          </span>
        </button>
      }
    />
  );
}
