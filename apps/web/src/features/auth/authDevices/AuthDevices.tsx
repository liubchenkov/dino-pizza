"use client";

import { Button } from "@/shared/ui/button";
import { Heading } from "@/shared/ui/heading";
import { Text } from "@/shared/ui/text";

import { AuthDeviceItem } from "./components/AuthDeviceItem";
import { useAuthDevices } from "./useAuthDevices";

export function AuthDevices() {
  const { state, functions } = useAuthDevices();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Heading
          as="h1"
          size={2}
          weight="bold"
          className="text-[32px] leading-10 tracking-normal"
        >
          Устройства
        </Heading>
        <Text size="sm" weight="medium" className="text-muted-foreground">
          Здесь выполнен вход в ваш аккаунт. Если не узнаёте устройство,
          завершите его сеанс.
        </Text>
      </div>

      <ul className="divide-y divide-border">
        {state.currentDevice && (
          <AuthDeviceItem
            device={state.currentDevice}
            action={
              <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary-soft-foreground">
                Текущее
              </span>
            }
          />
        )}
        {state.otherDevices.map((device) => (
          <AuthDeviceItem
            key={device.id}
            device={device}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => functions.revokeDevice(device.id)}
                className="h-9 rounded-full px-4"
              >
                Выйти
              </Button>
            }
          />
        ))}
      </ul>

      {state.hasOtherDevices ? (
        <Button
          variant="destructive"
          onClick={functions.revokeOtherDevices}
          className="min-h-13 w-full px-3 whitespace-normal sm:w-fit sm:px-6"
        >
          Выйти на всех других устройствах
        </Button>
      ) : (
        <Text size="sm" weight="medium" className="text-muted-foreground">
          Других активных сеансов нет
        </Text>
      )}
    </section>
  );
}
