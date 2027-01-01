"use client";

import { XIcon } from "@phosphor-icons/react/ssr";
import type { ReactElement } from "react";

import { AuthLogoutButton } from "@/features/auth";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { FieldError } from "@/shared/ui/field";

import { useUserProfileEditDrawer } from "../hooks/useUserProfileEditDrawer";
import type { User } from "../userProfile.types";
import { UserProfileField } from "./UserProfileField";

type UserProfileEditDrawerProps = {
  user: User;
  children: ReactElement;
};

export function UserProfileEditDrawer({
  user,
  children,
}: UserProfileEditDrawerProps) {
  const { form, state, functions } = useUserProfileEditDrawer({ user });
  const { errors } = form.formState;

  return (
    <Drawer
      swipeDirection="right"
      open={state.open}
      onOpenChange={functions.onOpenChange}
    >
      <DrawerTrigger render={children} />
      <DrawerContent>
        <form
          noValidate
          onSubmit={functions.onSubmit}
          className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-6"
        >
          <div className="flex h-14 items-center gap-2 py-3">
            <DrawerTitle className="flex-1 text-2xl leading-8 font-bold tracking-[0.12px]">
              Редактирование данных
            </DrawerTitle>
            <DrawerClose
              aria-label="Закрыть"
              className="flex size-6 shrink-0 items-center justify-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <XIcon weight="bold" className="size-6" />
            </DrawerClose>
          </div>

          <UserProfileField
            id="profile-first-name"
            label="Имя"
            autoComplete="given-name"
            error={errors.firstName}
            registration={form.register("firstName")}
          />
          <UserProfileField
            id="profile-phone"
            label="Телефон"
            type="tel"
            autoComplete="tel"
            error={errors.phone}
            registration={form.register("phone")}
          />
          <UserProfileField
            id="profile-email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email}
            registration={form.register("email")}
          />

          <div className="flex flex-col gap-2 py-4">
            <Button
              type="submit"
              variant="secondary"
              pending={state.pending}
              className="h-13 w-full px-6"
            >
              Обновить данные
            </Button>
            <AuthLogoutButton />
            <FieldError
              errors={[errors.root?.server]}
              className="text-center"
            />
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
