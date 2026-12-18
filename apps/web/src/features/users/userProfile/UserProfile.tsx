"use client";

import { Pencil } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { SectionCard } from "@/shared/ui/section-card";

import { UserProfileDataRow } from "./components/UserProfileDataRow";
import { UserProfileEditDrawer } from "./components/UserProfileEditDrawer";
import { useUserProfile } from "./useUserProfile";

export function UserProfile() {
  const { state } = useUserProfile();

  if (!state.user) {
    return <div aria-hidden className="h-80 rounded-3xl bg-secondary" />;
  }

  return (
    <SectionCard
      title="Личные данные"
      description="Используются для связи по заказам и доставки"
      action={
        <UserProfileEditDrawer
          user={state.user}
          trigger={
            <Button variant="outline" className="h-11 px-5">
              <Pencil />
              Редактировать
            </Button>
          }
        />
      }
    >
      <dl className="grid gap-2 sm:grid-cols-2">
        <UserProfileDataRow label="Имя" value={state.user.firstname} />
        <UserProfileDataRow label="Телефон" value={state.user.phone ?? null} />
        <UserProfileDataRow
          label="Email"
          value={state.user.email}
          className="sm:col-span-2"
        />
      </dl>
    </SectionCard>
  );
}
