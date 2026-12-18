"use client";

import { Button } from "@/shared/ui/button";
import { SectionCard } from "@/shared/ui/section-card";
import { Text } from "@/shared/ui/text";

import { AuthDeviceGroup } from "./components/AuthDeviceGroup";
import { AuthDeviceItem } from "./components/AuthDeviceItem";
import { useAuthDevices } from "./useAuthDevices";

export function AuthDevices() {
  const { state, functions } = useAuthDevices();

  return (
    <SectionCard
      title="Устройства"
      description="Здесь выполнен вход в ваш аккаунт. Если не узнаёте устройство, завершите его сеанс"
    >
      {state.currentDevice && (
        <AuthDeviceGroup title="Это устройство">
          <ul>
            <AuthDeviceItem
              device={state.currentDevice}
              action={
                <span className="shrink-0 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                  Текущее
                </span>
              }
            />
          </ul>
        </AuthDeviceGroup>
      )}

      <AuthDeviceGroup title="Другие устройства">
        {state.hasOtherDevices ? (
          <ul className="flex flex-col gap-2">
            {state.otherDevices.map((device) => (
              <AuthDeviceItem
                key={device.id}
                device={device}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => functions.revokeDevice(device.id)}
                    className="h-9 px-4"
                  >
                    Выйти
                  </Button>
                }
              />
            ))}
          </ul>
        ) : (
          <Text
            size="sm"
            weight="medium"
            className="rounded-2xl bg-background p-4 text-muted-foreground"
          >
            Других активных сеансов нет
          </Text>
        )}
      </AuthDeviceGroup>

      {state.hasOtherDevices && (
        <Button
          variant="destructive"
          onClick={functions.revokeOtherDevices}
          className="h-13 w-full px-6 sm:w-fit"
        >
          Выйти на всех других устройствах
        </Button>
      )}
    </SectionCard>
  );
}
