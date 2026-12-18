"use client";

import Image from "next/image";

import { Text } from "@/shared/ui/text";

import profileMascot from "./assets/profile-mascot.svg";
import { useUserProfileCard } from "./useUserProfileCard";

export function UserProfileCard() {
  const { state } = useUserProfileCard();

  if (!state.user) {
    return <div aria-hidden className="h-16" />;
  }

  return (
    <div className="flex items-center gap-4 px-2 lg:px-0">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-background">
        <Image
          src={profileMascot}
          alt=""
          unoptimized
          className="absolute top-0 left-0.5 size-full"
        />
      </div>

      <div className="flex min-w-0 flex-col">
        <Text weight="medium" className="truncate text-xl leading-7">
          {state.fullName}
        </Text>
        <Text
          size="sm"
          weight="medium"
          className="truncate text-muted-foreground"
        >
          {state.user.email}
        </Text>
      </div>
    </div>
  );
}
